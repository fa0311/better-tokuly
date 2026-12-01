// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/plans/v1/plans.proto), generator cpp-generate/1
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
namespace plans {
namespace v1 {
struct AddChecklistItemRequest;
struct AddChecklistItemResponse;
struct AddExpenseRequest;
struct AddExpenseResponse;
struct Anniversary;
struct AnniversaryChanged;
struct AnswerFreeStatusRequest;
struct AnswerFreeStatusResponse;
struct AnswerPollRequest;
struct AnswerPollResponse;
struct Balance;
struct Birthday;
struct CalendarEntry;
struct CancelPlanRequest;
struct CancelPlanResponse;
struct ChecklistChanged;
struct ChecklistItem;
struct ClearFreeStatusRequest;
struct ClearFreeStatusResponse;
struct ClosePollRequest;
struct ClosePollResponse;
struct Countdown;
struct CreateCountdownRequest;
struct CreateCountdownResponse;
struct CreatePlanRequest;
struct CreatePlanResponse;
struct CreatePollRequest;
struct CreatePollResponse;
struct CurrencySplit;
struct DeleteCountdownRequest;
struct DeleteCountdownResponse;
struct DeletePollRequest;
struct DeletePollResponse;
struct EndAnniversaryRequest;
struct EndAnniversaryResponse;
struct Expense;
struct ExpenseInput;
struct ExpenseShare;
struct ExpensesChanged;
struct FinalizePollRequest;
struct FinalizePollResponse;
struct FreeAnswer;
struct FreeStatus;
struct FreeStatusChanged;
struct GetCalendarRequest;
struct GetCalendarResponse;
struct GetCountdownRequest;
struct GetCountdownResponse;
struct GetFreeStatusRequest;
struct GetFreeStatusResponse;
struct GetPlanRequest;
struct GetPlanResponse;
struct GetPlansSettingsRequest;
struct GetPlansSettingsResponse;
struct GetPollRequest;
struct GetPollResponse;
struct GetSplitRequest;
struct GetSplitResponse;
struct InviteCoupleRequest;
struct InviteCoupleResponse;
struct InviteToPlanRequest;
struct InviteToPlanResponse;
struct InviteToPollRequest;
struct InviteToPollResponse;
struct LeavePlanRequest;
struct LeavePlanResponse;
struct LeavePollRequest;
struct LeavePollResponse;
struct ListAnniversariesRequest;
struct ListAnniversariesResponse;
struct ListBirthdaysRequest;
struct ListBirthdaysResponse;
struct ListCountdownsRequest;
struct ListCountdownsResponse;
struct ListExpensesRequest;
struct ListExpensesResponse;
struct ListFreeAlertsRequest;
struct ListFreeAlertsResponse;
struct ListFreeAnswersRequest;
struct ListFreeAnswersResponse;
struct ListFreeFriendsRequest;
struct ListFreeFriendsResponse;
struct ListPlansRequest;
struct ListPlansResponse;
struct ListPollsRequest;
struct ListPollsResponse;
struct Milestone;
struct Plan;
struct PlanChanged;
struct PlanCounts;
struct PlanParticipant;
struct PlanPlace;
struct PlanRsvpChanged;
struct PlanTime;
struct PlansEvent;
struct PlansSettings;
struct Poll;
struct PollChanged;
struct PollParticipant;
struct PollSlot;
struct PollSlotInput;
struct PollSlotTally;
struct RemindPollParticipantsRequest;
struct RemindPollParticipantsResponse;
struct RemoveChecklistItemRequest;
struct RemoveChecklistItemResponse;
struct RemoveExpenseRequest;
struct RemoveExpenseResponse;
struct RemovePlanParticipantRequest;
struct RemovePlanParticipantResponse;
struct RemovePollParticipantRequest;
struct RemovePollParticipantResponse;
struct RemoveSettlementRequest;
struct RemoveSettlementResponse;
struct ReopenPollRequest;
struct ReopenPollResponse;
struct RespondCoupleInviteRequest;
struct RespondCoupleInviteResponse;
struct RespondToPlanRequest;
struct RespondToPlanResponse;
struct SetFreeAlertRequest;
struct SetFreeAlertResponse;
struct SetFreeStatusRequest;
struct SetFreeStatusResponse;
struct SetPlanRoleRequest;
struct SetPlanRoleResponse;
struct SettleTransferRequest;
struct SettleTransferResponse;
struct Settlement;
struct SlotAnswer;
struct StartFriendshipCounterRequest;
struct StartFriendshipCounterResponse;
struct Transfer;
struct UpdateAnniversaryRequest;
struct UpdateAnniversaryResponse;
struct UpdateChecklistItemRequest;
struct UpdateChecklistItemResponse;
struct UpdateCountdownRequest;
struct UpdateCountdownResponse;
struct UpdateExpenseRequest;
struct UpdateExpenseResponse;
struct UpdatePlanRequest;
struct UpdatePlanResponse;
struct UpdatePlansSettingsRequest;
struct UpdatePlansSettingsResponse;
struct UpdatePollRequest;
struct UpdatePollResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class AnniversaryKind : int32_t {
  ANNIVERSARY_KIND_UNSPECIFIED = 0,
  ANNIVERSARY_KIND_FRIENDSHIP = 1,
  ANNIVERSARY_KIND_COUPLE = 2,
};

enum class AnniversaryStatus : int32_t {
  ANNIVERSARY_STATUS_UNSPECIFIED = 0,
  ANNIVERSARY_STATUS_PENDING = 1,
  ANNIVERSARY_STATUS_ACTIVE = 2,
};

enum class CalendarEntryKind : int32_t {
  CALENDAR_ENTRY_KIND_UNSPECIFIED = 0,
  CALENDAR_ENTRY_KIND_PLAN = 1,
  CALENDAR_ENTRY_KIND_POLL_DEADLINE = 2,
  CALENDAR_ENTRY_KIND_COUNTDOWN = 3,
  CALENDAR_ENTRY_KIND_ANNIVERSARY = 4,
  CALENDAR_ENTRY_KIND_BIRTHDAY = 5,
};

enum class ChecklistKind : int32_t {
  CHECKLIST_KIND_UNSPECIFIED = 0,
  CHECKLIST_KIND_BRING = 1,
  CHECKLIST_KIND_TODO = 2,
};

enum class CountdownSharing : int32_t {
  COUNTDOWN_SHARING_UNSPECIFIED = 0,
  COUNTDOWN_SHARING_PRIVATE = 1,
  COUNTDOWN_SHARING_CHOSEN = 2,
  COUNTDOWN_SHARING_PROFILE = 3,
};

enum class FreeAudience : int32_t {
  FREE_AUDIENCE_UNSPECIFIED = 0,
  FREE_AUDIENCE_FRIENDS = 1,
  FREE_AUDIENCE_BEST_FRIENDS = 2,
  FREE_AUDIENCE_CHOSEN = 3,
};

enum class FreeWindow : int32_t {
  FREE_WINDOW_UNSPECIFIED = 0,
  FREE_WINDOW_NOW = 1,
  FREE_WINDOW_TODAY = 2,
  FREE_WINDOW_TONIGHT = 3,
  FREE_WINDOW_WEEKEND = 4,
  FREE_WINDOW_CUSTOM = 5,
};

enum class MilestoneKind : int32_t {
  MILESTONE_KIND_UNSPECIFIED = 0,
  MILESTONE_KIND_DAYS = 1,
  MILESTONE_KIND_HALF_YEAR = 2,
  MILESTONE_KIND_YEARS = 3,
};

enum class PlanChange : int32_t {
  PLAN_CHANGE_UNSPECIFIED = 0,
  PLAN_CHANGE_INVITED = 1,
  PLAN_CHANGE_UPDATED = 2,
  PLAN_CHANGE_CANCELLED = 3,
  PLAN_CHANGE_PARTICIPANTS = 4,
  PLAN_CHANGE_REMOVED = 5,
};

enum class PlanListFilter : int32_t {
  PLAN_LIST_FILTER_UNSPECIFIED = 0,
  PLAN_LIST_FILTER_UPCOMING = 1,
  PLAN_LIST_FILTER_INVITED = 2,
  PLAN_LIST_FILTER_PAST = 3,
};

enum class PlanRole : int32_t {
  PLAN_ROLE_UNSPECIFIED = 0,
  PLAN_ROLE_HOST = 1,
  PLAN_ROLE_CO_HOST = 2,
  PLAN_ROLE_GUEST = 3,
};

enum class PlanStatus : int32_t {
  PLAN_STATUS_UNSPECIFIED = 0,
  PLAN_STATUS_ACTIVE = 1,
  PLAN_STATUS_CANCELLED = 2,
};

enum class PollAnswer : int32_t {
  POLL_ANSWER_UNSPECIFIED = 0,
  POLL_ANSWER_YES = 1,
  POLL_ANSWER_MAYBE = 2,
  POLL_ANSWER_NO = 3,
};

enum class PollStatus : int32_t {
  POLL_STATUS_UNSPECIFIED = 0,
  POLL_STATUS_OPEN = 1,
  POLL_STATUS_CLOSED = 2,
  POLL_STATUS_FINALIZED = 3,
};

enum class Rsvp : int32_t {
  RSVP_UNSPECIFIED = 0,
  RSVP_INVITED = 1,
  RSVP_GOING = 2,
  RSVP_MAYBE = 3,
  RSVP_DECLINED = 4,
  RSVP_WAITLISTED = 5,
};

enum class SplitMethod : int32_t {
  SPLIT_METHOD_UNSPECIFIED = 0,
  SPLIT_METHOD_EQUAL = 1,
  SPLIT_METHOD_EXACT = 2,
  SPLIT_METHOD_SHARES = 3,
};

struct AddChecklistItemRequest {
  std::string plan_id{};
  ::tokuly::plans::v1::ChecklistKind kind{};
  std::string text{};
};

struct AddChecklistItemResponse {
  std::unique_ptr<::tokuly::plans::v1::ChecklistItem> item;
};

struct AddExpenseRequest {
  std::string plan_id{};
  std::unique_ptr<::tokuly::plans::v1::ExpenseInput> expense;
};

struct AddExpenseResponse {
  std::unique_ptr<::tokuly::plans::v1::Expense> expense;
};

struct Anniversary {
  std::string id{};
  ::tokuly::plans::v1::AnniversaryKind kind{};
  ::tokuly::plans::v1::AnniversaryStatus status{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> partner;
  std::string start_date{};
  bool count_start_day{};
  int32_t days{};
  std::string title{};
  std::string emoji{};
  bool invited_by_me{};
  bool show_on_profile{};
  bool partner_shows_on_profile{};
  std::vector<std::unique_ptr<::tokuly::plans::v1::Milestone>> upcoming;
  ::tokuly::Timestamp created_at{};
};

struct AnniversaryChanged {
  std::unique_ptr<::tokuly::plans::v1::Anniversary> anniversary;
  std::string ended_anniversary_id{};
};

struct AnswerFreeStatusRequest {
  std::string user_id{};
  std::string message{};
};

struct AnswerFreeStatusResponse {
  std::unique_ptr<::tokuly::plans::v1::FreeAnswer> answer;
  std::unique_ptr<::tokuly::plans::v1::FreeStatus> status;
  std::unique_ptr<::tokuly::plans::v1::CreatePlanRequest> plan_draft;
};

struct AnswerPollRequest {
  std::string poll_id{};
  std::vector<std::unique_ptr<::tokuly::plans::v1::SlotAnswer>> answers;
  std::string comment{};
};

struct AnswerPollResponse {
  std::unique_ptr<::tokuly::plans::v1::Poll> poll;
};

struct Balance {
  std::string user_id{};
  int64_t paid{};
  int64_t owed{};
  int64_t sent{};
  int64_t received{};
  int64_t net{};
};

struct Birthday {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  int32_t month{};
  int32_t day{};
  std::string next_date{};
  int32_t days_left{};
};

struct CalendarEntry {
  ::tokuly::plans::v1::CalendarEntryKind kind{};
  std::string date{};
  ::tokuly::Timestamp start_at{};
  std::string title{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> label;
  std::string emoji{};
  std::string ref_id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string path{};
  ::tokuly::plans::v1::Rsvp rsvp{};
};

struct CancelPlanRequest {
  std::string plan_id{};
  std::string reason{};
};

struct CancelPlanResponse {
  std::unique_ptr<::tokuly::plans::v1::Plan> plan;
};

struct ChecklistChanged {
  std::string plan_id{};
  std::unique_ptr<::tokuly::plans::v1::ChecklistItem> item;
  std::string removed_item_id{};
};

struct ChecklistItem {
  std::string id{};
  std::string plan_id{};
  ::tokuly::plans::v1::ChecklistKind kind{};
  std::string text{};
  std::string created_by_user_id{};
  std::string claimed_by_user_id{};
  bool done{};
  std::string done_by_user_id{};
  ::tokuly::Timestamp done_at{};
  ::tokuly::Timestamp created_at{};
};

struct ClearFreeStatusRequest {
};

struct ClearFreeStatusResponse {
};

struct ClosePollRequest {
  std::string poll_id{};
};

struct ClosePollResponse {
  std::unique_ptr<::tokuly::plans::v1::Poll> poll;
};

struct Countdown {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> owner;
  std::string title{};
  std::string emoji{};
  std::string date{};
  bool repeats_yearly{};
  std::string next_date{};
  int32_t days_left{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::plans::v1::CountdownSharing sharing{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> shared_with;
};

struct CreateCountdownRequest {
  std::string title{};
  std::string emoji{};
  std::string date{};
  bool repeats_yearly{};
  ::tokuly::plans::v1::CountdownSharing sharing{};
  std::vector<std::string> shared_with_ids;
};

struct CreateCountdownResponse {
  std::unique_ptr<::tokuly::plans::v1::Countdown> countdown;
};

struct CreatePlanRequest {
  std::string title{};
  std::string emoji{};
  std::string description{};
  std::unique_ptr<::tokuly::plans::v1::PlanTime> time;
  std::unique_ptr<::tokuly::plans::v1::PlanPlace> place;
  std::vector<std::string> invitee_ids;
  bool guests_can_invite{};
  int32_t capacity{};
  std::optional<bool> remind_day_before;
  std::optional<int32_t> remind_minutes_before;
  std::string currency{};
};

struct CreatePlanResponse {
  std::unique_ptr<::tokuly::plans::v1::Plan> plan;
};

struct CreatePollRequest {
  std::string title{};
  std::string description{};
  std::vector<std::unique_ptr<::tokuly::plans::v1::PollSlotInput>> slots;
  std::vector<std::string> invitee_ids;
  bool open_to_friends{};
  ::tokuly::Timestamp deadline{};
  std::string time_zone{};
};

struct CreatePollResponse {
  std::unique_ptr<::tokuly::plans::v1::Poll> poll;
};

struct CurrencySplit {
  std::string currency{};
  int64_t total{};
  std::vector<std::unique_ptr<::tokuly::plans::v1::Balance>> balances;
  std::vector<std::unique_ptr<::tokuly::plans::v1::Transfer>> transfers;
};

struct DeleteCountdownRequest {
  std::string countdown_id{};
};

struct DeleteCountdownResponse {
};

struct DeletePollRequest {
  std::string poll_id{};
};

struct DeletePollResponse {
};

struct EndAnniversaryRequest {
  std::string anniversary_id{};
};

struct EndAnniversaryResponse {
};

struct Expense {
  std::string id{};
  std::string plan_id{};
  std::string title{};
  int64_t amount{};
  std::string currency{};
  std::string paid_by_user_id{};
  ::tokuly::plans::v1::SplitMethod method{};
  std::vector<std::unique_ptr<::tokuly::plans::v1::ExpenseShare>> shares;
  std::string created_by_user_id{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
};

struct ExpenseInput {
  std::string title{};
  int64_t amount{};
  std::string currency{};
  std::string paid_by_user_id{};
  ::tokuly::plans::v1::SplitMethod method{};
  std::vector<std::unique_ptr<::tokuly::plans::v1::ExpenseShare>> shares;
};

struct ExpenseShare {
  std::string user_id{};
  int64_t amount{};
  int32_t weight{};
};

struct ExpensesChanged {
  std::string plan_id{};
  std::unique_ptr<::tokuly::plans::v1::Expense> expense;
  std::string removed_expense_id{};
  bool settlements_changed{};
};

struct FinalizePollRequest {
  std::string poll_id{};
  std::string slot_id{};
  std::string emoji{};
  std::unique_ptr<::tokuly::plans::v1::PlanPlace> place;
  std::string description{};
};

struct FinalizePollResponse {
  std::unique_ptr<::tokuly::plans::v1::Poll> poll;
  std::unique_ptr<::tokuly::plans::v1::Plan> plan;
};

struct FreeAnswer {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string message{};
  ::tokuly::Timestamp created_at{};
};

struct FreeStatus {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::plans::v1::FreeWindow window{};
  ::tokuly::Timestamp starts_at{};
  ::tokuly::Timestamp ends_at{};
  std::string note{};
  std::unique_ptr<::tokuly::common::v1::LatLng> area;
  std::string area_name{};
  bool free_now{};
  ::tokuly::Timestamp created_at{};
  bool answered_by_me{};
  ::tokuly::plans::v1::FreeAudience audience{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> chosen;
  int32_t answer_count{};
};

struct FreeStatusChanged {
  std::string user_id{};
  std::unique_ptr<::tokuly::plans::v1::FreeStatus> status;
};

struct GetCalendarRequest {
  std::string month{};
  std::string time_zone{};
};

struct GetCalendarResponse {
  std::vector<std::unique_ptr<::tokuly::plans::v1::CalendarEntry>> entries;
};

struct GetCountdownRequest {
  std::string countdown_id{};
};

struct GetCountdownResponse {
  std::unique_ptr<::tokuly::plans::v1::Countdown> countdown;
};

struct GetFreeStatusRequest {
  std::string user_id{};
};

struct GetFreeStatusResponse {
  std::unique_ptr<::tokuly::plans::v1::FreeStatus> status;
};

struct GetPlanRequest {
  std::string plan_id{};
};

struct GetPlanResponse {
  std::unique_ptr<::tokuly::plans::v1::Plan> plan;
};

struct GetPlansSettingsRequest {
};

struct GetPlansSettingsResponse {
  std::unique_ptr<::tokuly::plans::v1::PlansSettings> settings;
};

struct GetPollRequest {
  std::string poll_id{};
};

struct GetPollResponse {
  std::unique_ptr<::tokuly::plans::v1::Poll> poll;
};

struct GetSplitRequest {
  std::string plan_id{};
};

struct GetSplitResponse {
  std::vector<std::unique_ptr<::tokuly::plans::v1::CurrencySplit>> splits;
  std::vector<std::unique_ptr<::tokuly::plans::v1::Settlement>> settlements;
  std::vector<std::unique_ptr<::tokuly::plans::v1::Settlement>> removed_settlements;
};

struct InviteCoupleRequest {
  std::string user_id{};
  std::string start_date{};
};

struct InviteCoupleResponse {
  std::unique_ptr<::tokuly::plans::v1::Anniversary> anniversary;
};

struct InviteToPlanRequest {
  std::string plan_id{};
  std::vector<std::string> user_ids;
};

struct InviteToPlanResponse {
  std::unique_ptr<::tokuly::plans::v1::Plan> plan;
  int32_t invited_count{};
};

struct InviteToPollRequest {
  std::string poll_id{};
  std::vector<std::string> user_ids;
};

struct InviteToPollResponse {
  std::unique_ptr<::tokuly::plans::v1::Poll> poll;
  int32_t invited_count{};
};

struct LeavePlanRequest {
  std::string plan_id{};
};

struct LeavePlanResponse {
};

struct LeavePollRequest {
  std::string poll_id{};
};

struct LeavePollResponse {
};

struct ListAnniversariesRequest {
};

struct ListAnniversariesResponse {
  std::vector<std::unique_ptr<::tokuly::plans::v1::Anniversary>> anniversaries;
};

struct ListBirthdaysRequest {
};

struct ListBirthdaysResponse {
  std::vector<std::unique_ptr<::tokuly::plans::v1::Birthday>> birthdays;
};

struct ListCountdownsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListCountdownsResponse {
  std::vector<std::unique_ptr<::tokuly::plans::v1::Countdown>> countdowns;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListExpensesRequest {
  std::string plan_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListExpensesResponse {
  std::vector<std::unique_ptr<::tokuly::plans::v1::Expense>> expenses;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListFreeAlertsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFreeAlertsResponse {
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> users;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListFreeAnswersRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFreeAnswersResponse {
  std::vector<std::unique_ptr<::tokuly::plans::v1::FreeAnswer>> answers;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListFreeFriendsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFreeFriendsResponse {
  std::vector<std::unique_ptr<::tokuly::plans::v1::FreeStatus>> statuses;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  std::unique_ptr<::tokuly::plans::v1::FreeStatus> mine;
};

struct ListPlansRequest {
  ::tokuly::plans::v1::PlanListFilter filter{};
  bool include_declined{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListPlansResponse {
  std::vector<std::unique_ptr<::tokuly::plans::v1::Plan>> plans;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListPollsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListPollsResponse {
  std::vector<std::unique_ptr<::tokuly::plans::v1::Poll>> polls;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct Milestone {
  ::tokuly::plans::v1::MilestoneKind kind{};
  int32_t number{};
  std::string date{};
  int32_t days_left{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> label;
};

struct Plan {
  std::string id{};
  std::string title{};
  std::string emoji{};
  std::string description{};
  std::unique_ptr<::tokuly::plans::v1::PlanTime> time;
  std::unique_ptr<::tokuly::plans::v1::PlanPlace> place;
  ::tokuly::plans::v1::PlanStatus status{};
  std::string host_user_id{};
  bool guests_can_invite{};
  int32_t capacity{};
  bool remind_day_before{};
  int32_t remind_minutes_before{};
  std::string currency{};
  std::unique_ptr<::tokuly::plans::v1::PlanCounts> counts;
  std::vector<std::unique_ptr<::tokuly::plans::v1::PlanParticipant>> participants;
  ::tokuly::plans::v1::PlanRole my_role{};
  ::tokuly::plans::v1::Rsvp my_rsvp{};
  std::vector<std::unique_ptr<::tokuly::plans::v1::ChecklistItem>> checklist;
  int32_t checklist_count{};
  int32_t checklist_done_count{};
  int32_t expense_count{};
  int32_t comment_count{};
  std::string poll_id{};
  std::string cancel_reason{};
  ::tokuly::Timestamp cancelled_at{};
  bool over{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
};

struct PlanChanged {
  std::string plan_id{};
  ::tokuly::plans::v1::PlanChange change{};
};

struct PlanCounts {
  int32_t going{};
  int32_t maybe{};
  int32_t declined{};
  int32_t invited{};
  int32_t waitlisted{};
};

struct PlanParticipant {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::plans::v1::PlanRole role{};
  ::tokuly::plans::v1::Rsvp rsvp{};
  std::string comment{};
  ::tokuly::Timestamp responded_at{};
  std::string invited_by_user_id{};
  int32_t waitlist_position{};
};

struct PlanPlace {
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::LatLng> location;
  std::string place_id{};
  std::string address{};
};

struct PlanRsvpChanged {
  std::string plan_id{};
  std::string user_id{};
  ::tokuly::plans::v1::Rsvp rsvp{};
  std::unique_ptr<::tokuly::plans::v1::PlanCounts> counts;
};

struct PlanTime {
  std::string time_zone{};
  struct Oneof_start_start_at { ::tokuly::Timestamp value; };
  struct Oneof_start_start_date { std::string value; };
  enum class StartCase { kNone = 0, kStartAt, kStartDate };
  std::variant<std::monostate, Oneof_start_start_at, Oneof_start_start_date> start;
  StartCase start_case() const {
    if (std::holds_alternative<Oneof_start_start_at>(start)) return StartCase::kStartAt;
    if (std::holds_alternative<Oneof_start_start_date>(start)) return StartCase::kStartDate;
    return StartCase::kNone;
  }
  struct Oneof_end_end_at { ::tokuly::Timestamp value; };
  struct Oneof_end_end_date { std::string value; };
  enum class EndCase { kNone = 0, kEndAt, kEndDate };
  std::variant<std::monostate, Oneof_end_end_at, Oneof_end_end_date> end;
  EndCase end_case() const {
    if (std::holds_alternative<Oneof_end_end_at>(end)) return EndCase::kEndAt;
    if (std::holds_alternative<Oneof_end_end_date>(end)) return EndCase::kEndDate;
    return EndCase::kNone;
  }
};

struct PlansEvent {
  struct Oneof_event_free_status_changed { std::unique_ptr<::tokuly::plans::v1::FreeStatusChanged> value; };
  struct Oneof_event_free_answer { std::unique_ptr<::tokuly::plans::v1::FreeAnswer> value; };
  struct Oneof_event_plan_changed { std::unique_ptr<::tokuly::plans::v1::PlanChanged> value; };
  struct Oneof_event_plan_rsvp_changed { std::unique_ptr<::tokuly::plans::v1::PlanRsvpChanged> value; };
  struct Oneof_event_checklist_changed { std::unique_ptr<::tokuly::plans::v1::ChecklistChanged> value; };
  struct Oneof_event_expenses_changed { std::unique_ptr<::tokuly::plans::v1::ExpensesChanged> value; };
  struct Oneof_event_poll_changed { std::unique_ptr<::tokuly::plans::v1::PollChanged> value; };
  struct Oneof_event_anniversary_changed { std::unique_ptr<::tokuly::plans::v1::AnniversaryChanged> value; };
  enum class EventCase { kNone = 0, kFreeStatusChanged, kFreeAnswer, kPlanChanged, kPlanRsvpChanged, kChecklistChanged, kExpensesChanged, kPollChanged, kAnniversaryChanged };
  std::variant<std::monostate, Oneof_event_free_status_changed, Oneof_event_free_answer, Oneof_event_plan_changed, Oneof_event_plan_rsvp_changed, Oneof_event_checklist_changed, Oneof_event_expenses_changed, Oneof_event_poll_changed, Oneof_event_anniversary_changed> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_free_status_changed>(event)) return EventCase::kFreeStatusChanged;
    if (std::holds_alternative<Oneof_event_free_answer>(event)) return EventCase::kFreeAnswer;
    if (std::holds_alternative<Oneof_event_plan_changed>(event)) return EventCase::kPlanChanged;
    if (std::holds_alternative<Oneof_event_plan_rsvp_changed>(event)) return EventCase::kPlanRsvpChanged;
    if (std::holds_alternative<Oneof_event_checklist_changed>(event)) return EventCase::kChecklistChanged;
    if (std::holds_alternative<Oneof_event_expenses_changed>(event)) return EventCase::kExpensesChanged;
    if (std::holds_alternative<Oneof_event_poll_changed>(event)) return EventCase::kPollChanged;
    if (std::holds_alternative<Oneof_event_anniversary_changed>(event)) return EventCase::kAnniversaryChanged;
    return EventCase::kNone;
  }
};

struct PlansSettings {
  bool share_birthday{};
};

struct Poll {
  std::string id{};
  std::string short_id{};
  std::string title{};
  std::string description{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> creator;
  std::string time_zone{};
  std::vector<std::unique_ptr<::tokuly::plans::v1::PollSlot>> slots;
  ::tokuly::plans::v1::PollStatus status{};
  bool open_to_friends{};
  ::tokuly::Timestamp deadline{};
  std::vector<std::unique_ptr<::tokuly::plans::v1::PollParticipant>> participants;
  int32_t participant_count{};
  int32_t answered_count{};
  std::string best_slot_id{};
  std::string final_slot_id{};
  std::string plan_id{};
  bool mine{};
  bool answered_by_me{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
};

struct PollChanged {
  std::string poll_id{};
  ::tokuly::plans::v1::PollStatus status{};
  std::vector<std::unique_ptr<::tokuly::plans::v1::PollSlotTally>> tallies;
  int32_t answered_count{};
  std::string best_slot_id{};
  std::string plan_id{};
  bool deleted{};
  bool details_changed{};
};

struct PollParticipant {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  bool invited{};
  std::vector<std::unique_ptr<::tokuly::plans::v1::SlotAnswer>> answers;
  std::string comment{};
  ::tokuly::Timestamp answered_at{};
};

struct PollSlot {
  std::string id{};
  ::tokuly::Timestamp end_at{};
  int32_t yes_count{};
  int32_t maybe_count{};
  int32_t no_count{};
  ::tokuly::plans::v1::PollAnswer my_answer{};
  struct Oneof_start_start_at { ::tokuly::Timestamp value; };
  struct Oneof_start_date { std::string value; };
  enum class StartCase { kNone = 0, kStartAt, kDate };
  std::variant<std::monostate, Oneof_start_start_at, Oneof_start_date> start;
  StartCase start_case() const {
    if (std::holds_alternative<Oneof_start_start_at>(start)) return StartCase::kStartAt;
    if (std::holds_alternative<Oneof_start_date>(start)) return StartCase::kDate;
    return StartCase::kNone;
  }
};

struct PollSlotInput {
  ::tokuly::Timestamp end_at{};
  struct Oneof_start_start_at { ::tokuly::Timestamp value; };
  struct Oneof_start_date { std::string value; };
  enum class StartCase { kNone = 0, kStartAt, kDate };
  std::variant<std::monostate, Oneof_start_start_at, Oneof_start_date> start;
  StartCase start_case() const {
    if (std::holds_alternative<Oneof_start_start_at>(start)) return StartCase::kStartAt;
    if (std::holds_alternative<Oneof_start_date>(start)) return StartCase::kDate;
    return StartCase::kNone;
  }
};

struct PollSlotTally {
  std::string slot_id{};
  int32_t yes_count{};
  int32_t maybe_count{};
  int32_t no_count{};
};

struct RemindPollParticipantsRequest {
  std::string poll_id{};
};

struct RemindPollParticipantsResponse {
  int32_t reminded_count{};
};

struct RemoveChecklistItemRequest {
  std::string item_id{};
};

struct RemoveChecklistItemResponse {
};

struct RemoveExpenseRequest {
  std::string expense_id{};
};

struct RemoveExpenseResponse {
};

struct RemovePlanParticipantRequest {
  std::string plan_id{};
  std::string user_id{};
};

struct RemovePlanParticipantResponse {
  std::unique_ptr<::tokuly::plans::v1::Plan> plan;
};

struct RemovePollParticipantRequest {
  std::string poll_id{};
  std::string user_id{};
};

struct RemovePollParticipantResponse {
  std::unique_ptr<::tokuly::plans::v1::Poll> poll;
};

struct RemoveSettlementRequest {
  std::string settlement_id{};
};

struct RemoveSettlementResponse {
};

struct ReopenPollRequest {
  std::string poll_id{};
};

struct ReopenPollResponse {
  std::unique_ptr<::tokuly::plans::v1::Poll> poll;
};

struct RespondCoupleInviteRequest {
  std::string anniversary_id{};
  bool accept{};
};

struct RespondCoupleInviteResponse {
  std::unique_ptr<::tokuly::plans::v1::Anniversary> anniversary;
};

struct RespondToPlanRequest {
  std::string plan_id{};
  ::tokuly::plans::v1::Rsvp rsvp{};
  std::string comment{};
};

struct RespondToPlanResponse {
  std::unique_ptr<::tokuly::plans::v1::Plan> plan;
  ::tokuly::plans::v1::Rsvp rsvp{};
};

struct SetFreeAlertRequest {
  std::string user_id{};
  bool enabled{};
};

struct SetFreeAlertResponse {
};

struct SetFreeStatusRequest {
  ::tokuly::plans::v1::FreeWindow window{};
  ::tokuly::Timestamp starts_at{};
  ::tokuly::Timestamp ends_at{};
  std::string note{};
  std::unique_ptr<::tokuly::common::v1::LatLng> area;
  std::string area_name{};
  ::tokuly::plans::v1::FreeAudience audience{};
  std::vector<std::string> chosen_user_ids;
};

struct SetFreeStatusResponse {
  std::unique_ptr<::tokuly::plans::v1::FreeStatus> status;
};

struct SetPlanRoleRequest {
  std::string plan_id{};
  std::string user_id{};
  ::tokuly::plans::v1::PlanRole role{};
};

struct SetPlanRoleResponse {
  std::unique_ptr<::tokuly::plans::v1::Plan> plan;
};

struct SettleTransferRequest {
  std::string plan_id{};
  std::string from_user_id{};
  std::string to_user_id{};
  int64_t amount{};
  std::string currency{};
};

struct SettleTransferResponse {
  std::unique_ptr<::tokuly::plans::v1::Settlement> settlement;
};

struct Settlement {
  std::string id{};
  std::string plan_id{};
  std::string from_user_id{};
  std::string to_user_id{};
  int64_t amount{};
  std::string currency{};
  std::string recorded_by_user_id{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp removed_at{};
  std::string removed_by_user_id{};
};

struct SlotAnswer {
  std::string slot_id{};
  ::tokuly::plans::v1::PollAnswer answer{};
};

struct StartFriendshipCounterRequest {
  std::string user_id{};
  std::string start_date{};
};

struct StartFriendshipCounterResponse {
  std::unique_ptr<::tokuly::plans::v1::Anniversary> anniversary;
};

struct Transfer {
  std::string from_user_id{};
  std::string to_user_id{};
  int64_t amount{};
};

struct UpdateAnniversaryRequest {
  std::string anniversary_id{};
  std::optional<std::string> start_date;
  std::optional<bool> count_start_day;
  std::optional<std::string> title;
  std::optional<std::string> emoji;
  std::optional<bool> show_on_profile;
};

struct UpdateAnniversaryResponse {
  std::unique_ptr<::tokuly::plans::v1::Anniversary> anniversary;
};

struct UpdateChecklistItemRequest {
  std::string item_id{};
  std::optional<std::string> text;
  std::optional<::tokuly::plans::v1::ChecklistKind> kind;
  std::optional<bool> claimed;
  std::optional<bool> done;
};

struct UpdateChecklistItemResponse {
  std::unique_ptr<::tokuly::plans::v1::ChecklistItem> item;
};

struct UpdateCountdownRequest {
  std::string countdown_id{};
  std::optional<std::string> title;
  std::optional<std::string> emoji;
  std::optional<std::string> date;
  std::optional<bool> repeats_yearly;
  ::tokuly::plans::v1::CountdownSharing sharing{};
  std::vector<std::string> shared_with_ids;
};

struct UpdateCountdownResponse {
  std::unique_ptr<::tokuly::plans::v1::Countdown> countdown;
};

struct UpdateExpenseRequest {
  std::string expense_id{};
  std::unique_ptr<::tokuly::plans::v1::ExpenseInput> expense;
};

struct UpdateExpenseResponse {
  std::unique_ptr<::tokuly::plans::v1::Expense> expense;
};

struct UpdatePlanRequest {
  std::string plan_id{};
  std::optional<std::string> title;
  std::optional<std::string> emoji;
  std::optional<std::string> description;
  std::unique_ptr<::tokuly::plans::v1::PlanTime> time;
  std::unique_ptr<::tokuly::plans::v1::PlanPlace> place;
  std::optional<bool> guests_can_invite;
  std::optional<int32_t> capacity;
  std::optional<bool> remind_day_before;
  std::optional<int32_t> remind_minutes_before;
  std::optional<std::string> currency;
};

struct UpdatePlanResponse {
  std::unique_ptr<::tokuly::plans::v1::Plan> plan;
};

struct UpdatePlansSettingsRequest {
  std::optional<bool> share_birthday;
};

struct UpdatePlansSettingsResponse {
  std::unique_ptr<::tokuly::plans::v1::PlansSettings> settings;
};

struct UpdatePollRequest {
  std::string poll_id{};
  std::optional<std::string> title;
  std::optional<std::string> description;
  std::optional<bool> open_to_friends;
  ::tokuly::Timestamp deadline{};
  bool clear_deadline{};
  std::vector<std::unique_ptr<::tokuly::plans::v1::PollSlotInput>> add_slots;
  std::vector<std::string> remove_slot_ids;
};

struct UpdatePollResponse {
  std::unique_ptr<::tokuly::plans::v1::Poll> poll;
};

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::AnniversaryKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AnniversaryKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::AnniversaryStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AnniversaryStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::CalendarEntryKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CalendarEntryKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::ChecklistKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ChecklistKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::CountdownSharing value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CountdownSharing& out);
inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::FreeAudience value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::FreeAudience& out);
inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::FreeWindow value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::FreeWindow& out);
inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::MilestoneKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::MilestoneKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::PlanChange value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanChange& out);
inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::PlanListFilter value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanListFilter& out);
inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::PlanRole value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanRole& out);
inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::PlanStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::PollAnswer value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PollAnswer& out);
inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::PollStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PollStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::Rsvp value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Rsvp& out);
inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::SplitMethod value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SplitMethod& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AddChecklistItemRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AddChecklistItemRequest& out);
inline bool operator==(const ::tokuly::plans::v1::AddChecklistItemRequest& a, const ::tokuly::plans::v1::AddChecklistItemRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::AddChecklistItemRequest& a, const ::tokuly::plans::v1::AddChecklistItemRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AddChecklistItemResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AddChecklistItemResponse& out);
inline bool operator==(const ::tokuly::plans::v1::AddChecklistItemResponse& a, const ::tokuly::plans::v1::AddChecklistItemResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::AddChecklistItemResponse& a, const ::tokuly::plans::v1::AddChecklistItemResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AddExpenseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AddExpenseRequest& out);
inline bool operator==(const ::tokuly::plans::v1::AddExpenseRequest& a, const ::tokuly::plans::v1::AddExpenseRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::AddExpenseRequest& a, const ::tokuly::plans::v1::AddExpenseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AddExpenseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AddExpenseResponse& out);
inline bool operator==(const ::tokuly::plans::v1::AddExpenseResponse& a, const ::tokuly::plans::v1::AddExpenseResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::AddExpenseResponse& a, const ::tokuly::plans::v1::AddExpenseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Anniversary& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Anniversary& out);
inline bool operator==(const ::tokuly::plans::v1::Anniversary& a, const ::tokuly::plans::v1::Anniversary& b);
inline bool operator!=(const ::tokuly::plans::v1::Anniversary& a, const ::tokuly::plans::v1::Anniversary& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AnniversaryChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AnniversaryChanged& out);
inline bool operator==(const ::tokuly::plans::v1::AnniversaryChanged& a, const ::tokuly::plans::v1::AnniversaryChanged& b);
inline bool operator!=(const ::tokuly::plans::v1::AnniversaryChanged& a, const ::tokuly::plans::v1::AnniversaryChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AnswerFreeStatusRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AnswerFreeStatusRequest& out);
inline bool operator==(const ::tokuly::plans::v1::AnswerFreeStatusRequest& a, const ::tokuly::plans::v1::AnswerFreeStatusRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::AnswerFreeStatusRequest& a, const ::tokuly::plans::v1::AnswerFreeStatusRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AnswerFreeStatusResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AnswerFreeStatusResponse& out);
inline bool operator==(const ::tokuly::plans::v1::AnswerFreeStatusResponse& a, const ::tokuly::plans::v1::AnswerFreeStatusResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::AnswerFreeStatusResponse& a, const ::tokuly::plans::v1::AnswerFreeStatusResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AnswerPollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AnswerPollRequest& out);
inline bool operator==(const ::tokuly::plans::v1::AnswerPollRequest& a, const ::tokuly::plans::v1::AnswerPollRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::AnswerPollRequest& a, const ::tokuly::plans::v1::AnswerPollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AnswerPollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AnswerPollResponse& out);
inline bool operator==(const ::tokuly::plans::v1::AnswerPollResponse& a, const ::tokuly::plans::v1::AnswerPollResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::AnswerPollResponse& a, const ::tokuly::plans::v1::AnswerPollResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Balance& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Balance& out);
inline bool operator==(const ::tokuly::plans::v1::Balance& a, const ::tokuly::plans::v1::Balance& b);
inline bool operator!=(const ::tokuly::plans::v1::Balance& a, const ::tokuly::plans::v1::Balance& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Birthday& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Birthday& out);
inline bool operator==(const ::tokuly::plans::v1::Birthday& a, const ::tokuly::plans::v1::Birthday& b);
inline bool operator!=(const ::tokuly::plans::v1::Birthday& a, const ::tokuly::plans::v1::Birthday& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CalendarEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CalendarEntry& out);
inline bool operator==(const ::tokuly::plans::v1::CalendarEntry& a, const ::tokuly::plans::v1::CalendarEntry& b);
inline bool operator!=(const ::tokuly::plans::v1::CalendarEntry& a, const ::tokuly::plans::v1::CalendarEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CancelPlanRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CancelPlanRequest& out);
inline bool operator==(const ::tokuly::plans::v1::CancelPlanRequest& a, const ::tokuly::plans::v1::CancelPlanRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::CancelPlanRequest& a, const ::tokuly::plans::v1::CancelPlanRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CancelPlanResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CancelPlanResponse& out);
inline bool operator==(const ::tokuly::plans::v1::CancelPlanResponse& a, const ::tokuly::plans::v1::CancelPlanResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::CancelPlanResponse& a, const ::tokuly::plans::v1::CancelPlanResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ChecklistChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ChecklistChanged& out);
inline bool operator==(const ::tokuly::plans::v1::ChecklistChanged& a, const ::tokuly::plans::v1::ChecklistChanged& b);
inline bool operator!=(const ::tokuly::plans::v1::ChecklistChanged& a, const ::tokuly::plans::v1::ChecklistChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ChecklistItem& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ChecklistItem& out);
inline bool operator==(const ::tokuly::plans::v1::ChecklistItem& a, const ::tokuly::plans::v1::ChecklistItem& b);
inline bool operator!=(const ::tokuly::plans::v1::ChecklistItem& a, const ::tokuly::plans::v1::ChecklistItem& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ClearFreeStatusRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ClearFreeStatusRequest& out);
inline bool operator==(const ::tokuly::plans::v1::ClearFreeStatusRequest& a, const ::tokuly::plans::v1::ClearFreeStatusRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::ClearFreeStatusRequest& a, const ::tokuly::plans::v1::ClearFreeStatusRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ClearFreeStatusResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ClearFreeStatusResponse& out);
inline bool operator==(const ::tokuly::plans::v1::ClearFreeStatusResponse& a, const ::tokuly::plans::v1::ClearFreeStatusResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::ClearFreeStatusResponse& a, const ::tokuly::plans::v1::ClearFreeStatusResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ClosePollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ClosePollRequest& out);
inline bool operator==(const ::tokuly::plans::v1::ClosePollRequest& a, const ::tokuly::plans::v1::ClosePollRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::ClosePollRequest& a, const ::tokuly::plans::v1::ClosePollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ClosePollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ClosePollResponse& out);
inline bool operator==(const ::tokuly::plans::v1::ClosePollResponse& a, const ::tokuly::plans::v1::ClosePollResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::ClosePollResponse& a, const ::tokuly::plans::v1::ClosePollResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Countdown& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Countdown& out);
inline bool operator==(const ::tokuly::plans::v1::Countdown& a, const ::tokuly::plans::v1::Countdown& b);
inline bool operator!=(const ::tokuly::plans::v1::Countdown& a, const ::tokuly::plans::v1::Countdown& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CreateCountdownRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CreateCountdownRequest& out);
inline bool operator==(const ::tokuly::plans::v1::CreateCountdownRequest& a, const ::tokuly::plans::v1::CreateCountdownRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::CreateCountdownRequest& a, const ::tokuly::plans::v1::CreateCountdownRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CreateCountdownResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CreateCountdownResponse& out);
inline bool operator==(const ::tokuly::plans::v1::CreateCountdownResponse& a, const ::tokuly::plans::v1::CreateCountdownResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::CreateCountdownResponse& a, const ::tokuly::plans::v1::CreateCountdownResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CreatePlanRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CreatePlanRequest& out);
inline bool operator==(const ::tokuly::plans::v1::CreatePlanRequest& a, const ::tokuly::plans::v1::CreatePlanRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::CreatePlanRequest& a, const ::tokuly::plans::v1::CreatePlanRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CreatePlanResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CreatePlanResponse& out);
inline bool operator==(const ::tokuly::plans::v1::CreatePlanResponse& a, const ::tokuly::plans::v1::CreatePlanResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::CreatePlanResponse& a, const ::tokuly::plans::v1::CreatePlanResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CreatePollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CreatePollRequest& out);
inline bool operator==(const ::tokuly::plans::v1::CreatePollRequest& a, const ::tokuly::plans::v1::CreatePollRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::CreatePollRequest& a, const ::tokuly::plans::v1::CreatePollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CreatePollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CreatePollResponse& out);
inline bool operator==(const ::tokuly::plans::v1::CreatePollResponse& a, const ::tokuly::plans::v1::CreatePollResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::CreatePollResponse& a, const ::tokuly::plans::v1::CreatePollResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CurrencySplit& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CurrencySplit& out);
inline bool operator==(const ::tokuly::plans::v1::CurrencySplit& a, const ::tokuly::plans::v1::CurrencySplit& b);
inline bool operator!=(const ::tokuly::plans::v1::CurrencySplit& a, const ::tokuly::plans::v1::CurrencySplit& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::DeleteCountdownRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::DeleteCountdownRequest& out);
inline bool operator==(const ::tokuly::plans::v1::DeleteCountdownRequest& a, const ::tokuly::plans::v1::DeleteCountdownRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::DeleteCountdownRequest& a, const ::tokuly::plans::v1::DeleteCountdownRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::DeleteCountdownResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::DeleteCountdownResponse& out);
inline bool operator==(const ::tokuly::plans::v1::DeleteCountdownResponse& a, const ::tokuly::plans::v1::DeleteCountdownResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::DeleteCountdownResponse& a, const ::tokuly::plans::v1::DeleteCountdownResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::DeletePollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::DeletePollRequest& out);
inline bool operator==(const ::tokuly::plans::v1::DeletePollRequest& a, const ::tokuly::plans::v1::DeletePollRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::DeletePollRequest& a, const ::tokuly::plans::v1::DeletePollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::DeletePollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::DeletePollResponse& out);
inline bool operator==(const ::tokuly::plans::v1::DeletePollResponse& a, const ::tokuly::plans::v1::DeletePollResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::DeletePollResponse& a, const ::tokuly::plans::v1::DeletePollResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::EndAnniversaryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::EndAnniversaryRequest& out);
inline bool operator==(const ::tokuly::plans::v1::EndAnniversaryRequest& a, const ::tokuly::plans::v1::EndAnniversaryRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::EndAnniversaryRequest& a, const ::tokuly::plans::v1::EndAnniversaryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::EndAnniversaryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::EndAnniversaryResponse& out);
inline bool operator==(const ::tokuly::plans::v1::EndAnniversaryResponse& a, const ::tokuly::plans::v1::EndAnniversaryResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::EndAnniversaryResponse& a, const ::tokuly::plans::v1::EndAnniversaryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Expense& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Expense& out);
inline bool operator==(const ::tokuly::plans::v1::Expense& a, const ::tokuly::plans::v1::Expense& b);
inline bool operator!=(const ::tokuly::plans::v1::Expense& a, const ::tokuly::plans::v1::Expense& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ExpenseInput& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ExpenseInput& out);
inline bool operator==(const ::tokuly::plans::v1::ExpenseInput& a, const ::tokuly::plans::v1::ExpenseInput& b);
inline bool operator!=(const ::tokuly::plans::v1::ExpenseInput& a, const ::tokuly::plans::v1::ExpenseInput& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ExpenseShare& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ExpenseShare& out);
inline bool operator==(const ::tokuly::plans::v1::ExpenseShare& a, const ::tokuly::plans::v1::ExpenseShare& b);
inline bool operator!=(const ::tokuly::plans::v1::ExpenseShare& a, const ::tokuly::plans::v1::ExpenseShare& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ExpensesChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ExpensesChanged& out);
inline bool operator==(const ::tokuly::plans::v1::ExpensesChanged& a, const ::tokuly::plans::v1::ExpensesChanged& b);
inline bool operator!=(const ::tokuly::plans::v1::ExpensesChanged& a, const ::tokuly::plans::v1::ExpensesChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::FinalizePollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::FinalizePollRequest& out);
inline bool operator==(const ::tokuly::plans::v1::FinalizePollRequest& a, const ::tokuly::plans::v1::FinalizePollRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::FinalizePollRequest& a, const ::tokuly::plans::v1::FinalizePollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::FinalizePollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::FinalizePollResponse& out);
inline bool operator==(const ::tokuly::plans::v1::FinalizePollResponse& a, const ::tokuly::plans::v1::FinalizePollResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::FinalizePollResponse& a, const ::tokuly::plans::v1::FinalizePollResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::FreeAnswer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::FreeAnswer& out);
inline bool operator==(const ::tokuly::plans::v1::FreeAnswer& a, const ::tokuly::plans::v1::FreeAnswer& b);
inline bool operator!=(const ::tokuly::plans::v1::FreeAnswer& a, const ::tokuly::plans::v1::FreeAnswer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::FreeStatus& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::FreeStatus& out);
inline bool operator==(const ::tokuly::plans::v1::FreeStatus& a, const ::tokuly::plans::v1::FreeStatus& b);
inline bool operator!=(const ::tokuly::plans::v1::FreeStatus& a, const ::tokuly::plans::v1::FreeStatus& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::FreeStatusChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::FreeStatusChanged& out);
inline bool operator==(const ::tokuly::plans::v1::FreeStatusChanged& a, const ::tokuly::plans::v1::FreeStatusChanged& b);
inline bool operator!=(const ::tokuly::plans::v1::FreeStatusChanged& a, const ::tokuly::plans::v1::FreeStatusChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetCalendarRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetCalendarRequest& out);
inline bool operator==(const ::tokuly::plans::v1::GetCalendarRequest& a, const ::tokuly::plans::v1::GetCalendarRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::GetCalendarRequest& a, const ::tokuly::plans::v1::GetCalendarRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetCalendarResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetCalendarResponse& out);
inline bool operator==(const ::tokuly::plans::v1::GetCalendarResponse& a, const ::tokuly::plans::v1::GetCalendarResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::GetCalendarResponse& a, const ::tokuly::plans::v1::GetCalendarResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetCountdownRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetCountdownRequest& out);
inline bool operator==(const ::tokuly::plans::v1::GetCountdownRequest& a, const ::tokuly::plans::v1::GetCountdownRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::GetCountdownRequest& a, const ::tokuly::plans::v1::GetCountdownRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetCountdownResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetCountdownResponse& out);
inline bool operator==(const ::tokuly::plans::v1::GetCountdownResponse& a, const ::tokuly::plans::v1::GetCountdownResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::GetCountdownResponse& a, const ::tokuly::plans::v1::GetCountdownResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetFreeStatusRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetFreeStatusRequest& out);
inline bool operator==(const ::tokuly::plans::v1::GetFreeStatusRequest& a, const ::tokuly::plans::v1::GetFreeStatusRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::GetFreeStatusRequest& a, const ::tokuly::plans::v1::GetFreeStatusRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetFreeStatusResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetFreeStatusResponse& out);
inline bool operator==(const ::tokuly::plans::v1::GetFreeStatusResponse& a, const ::tokuly::plans::v1::GetFreeStatusResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::GetFreeStatusResponse& a, const ::tokuly::plans::v1::GetFreeStatusResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetPlanRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetPlanRequest& out);
inline bool operator==(const ::tokuly::plans::v1::GetPlanRequest& a, const ::tokuly::plans::v1::GetPlanRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::GetPlanRequest& a, const ::tokuly::plans::v1::GetPlanRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetPlanResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetPlanResponse& out);
inline bool operator==(const ::tokuly::plans::v1::GetPlanResponse& a, const ::tokuly::plans::v1::GetPlanResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::GetPlanResponse& a, const ::tokuly::plans::v1::GetPlanResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetPlansSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetPlansSettingsRequest& out);
inline bool operator==(const ::tokuly::plans::v1::GetPlansSettingsRequest& a, const ::tokuly::plans::v1::GetPlansSettingsRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::GetPlansSettingsRequest& a, const ::tokuly::plans::v1::GetPlansSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetPlansSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetPlansSettingsResponse& out);
inline bool operator==(const ::tokuly::plans::v1::GetPlansSettingsResponse& a, const ::tokuly::plans::v1::GetPlansSettingsResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::GetPlansSettingsResponse& a, const ::tokuly::plans::v1::GetPlansSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetPollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetPollRequest& out);
inline bool operator==(const ::tokuly::plans::v1::GetPollRequest& a, const ::tokuly::plans::v1::GetPollRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::GetPollRequest& a, const ::tokuly::plans::v1::GetPollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetPollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetPollResponse& out);
inline bool operator==(const ::tokuly::plans::v1::GetPollResponse& a, const ::tokuly::plans::v1::GetPollResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::GetPollResponse& a, const ::tokuly::plans::v1::GetPollResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetSplitRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetSplitRequest& out);
inline bool operator==(const ::tokuly::plans::v1::GetSplitRequest& a, const ::tokuly::plans::v1::GetSplitRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::GetSplitRequest& a, const ::tokuly::plans::v1::GetSplitRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetSplitResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetSplitResponse& out);
inline bool operator==(const ::tokuly::plans::v1::GetSplitResponse& a, const ::tokuly::plans::v1::GetSplitResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::GetSplitResponse& a, const ::tokuly::plans::v1::GetSplitResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::InviteCoupleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::InviteCoupleRequest& out);
inline bool operator==(const ::tokuly::plans::v1::InviteCoupleRequest& a, const ::tokuly::plans::v1::InviteCoupleRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::InviteCoupleRequest& a, const ::tokuly::plans::v1::InviteCoupleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::InviteCoupleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::InviteCoupleResponse& out);
inline bool operator==(const ::tokuly::plans::v1::InviteCoupleResponse& a, const ::tokuly::plans::v1::InviteCoupleResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::InviteCoupleResponse& a, const ::tokuly::plans::v1::InviteCoupleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::InviteToPlanRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::InviteToPlanRequest& out);
inline bool operator==(const ::tokuly::plans::v1::InviteToPlanRequest& a, const ::tokuly::plans::v1::InviteToPlanRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::InviteToPlanRequest& a, const ::tokuly::plans::v1::InviteToPlanRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::InviteToPlanResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::InviteToPlanResponse& out);
inline bool operator==(const ::tokuly::plans::v1::InviteToPlanResponse& a, const ::tokuly::plans::v1::InviteToPlanResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::InviteToPlanResponse& a, const ::tokuly::plans::v1::InviteToPlanResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::InviteToPollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::InviteToPollRequest& out);
inline bool operator==(const ::tokuly::plans::v1::InviteToPollRequest& a, const ::tokuly::plans::v1::InviteToPollRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::InviteToPollRequest& a, const ::tokuly::plans::v1::InviteToPollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::InviteToPollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::InviteToPollResponse& out);
inline bool operator==(const ::tokuly::plans::v1::InviteToPollResponse& a, const ::tokuly::plans::v1::InviteToPollResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::InviteToPollResponse& a, const ::tokuly::plans::v1::InviteToPollResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::LeavePlanRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::LeavePlanRequest& out);
inline bool operator==(const ::tokuly::plans::v1::LeavePlanRequest& a, const ::tokuly::plans::v1::LeavePlanRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::LeavePlanRequest& a, const ::tokuly::plans::v1::LeavePlanRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::LeavePlanResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::LeavePlanResponse& out);
inline bool operator==(const ::tokuly::plans::v1::LeavePlanResponse& a, const ::tokuly::plans::v1::LeavePlanResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::LeavePlanResponse& a, const ::tokuly::plans::v1::LeavePlanResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::LeavePollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::LeavePollRequest& out);
inline bool operator==(const ::tokuly::plans::v1::LeavePollRequest& a, const ::tokuly::plans::v1::LeavePollRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::LeavePollRequest& a, const ::tokuly::plans::v1::LeavePollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::LeavePollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::LeavePollResponse& out);
inline bool operator==(const ::tokuly::plans::v1::LeavePollResponse& a, const ::tokuly::plans::v1::LeavePollResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::LeavePollResponse& a, const ::tokuly::plans::v1::LeavePollResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListAnniversariesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListAnniversariesRequest& out);
inline bool operator==(const ::tokuly::plans::v1::ListAnniversariesRequest& a, const ::tokuly::plans::v1::ListAnniversariesRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::ListAnniversariesRequest& a, const ::tokuly::plans::v1::ListAnniversariesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListAnniversariesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListAnniversariesResponse& out);
inline bool operator==(const ::tokuly::plans::v1::ListAnniversariesResponse& a, const ::tokuly::plans::v1::ListAnniversariesResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::ListAnniversariesResponse& a, const ::tokuly::plans::v1::ListAnniversariesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListBirthdaysRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListBirthdaysRequest& out);
inline bool operator==(const ::tokuly::plans::v1::ListBirthdaysRequest& a, const ::tokuly::plans::v1::ListBirthdaysRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::ListBirthdaysRequest& a, const ::tokuly::plans::v1::ListBirthdaysRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListBirthdaysResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListBirthdaysResponse& out);
inline bool operator==(const ::tokuly::plans::v1::ListBirthdaysResponse& a, const ::tokuly::plans::v1::ListBirthdaysResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::ListBirthdaysResponse& a, const ::tokuly::plans::v1::ListBirthdaysResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListCountdownsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListCountdownsRequest& out);
inline bool operator==(const ::tokuly::plans::v1::ListCountdownsRequest& a, const ::tokuly::plans::v1::ListCountdownsRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::ListCountdownsRequest& a, const ::tokuly::plans::v1::ListCountdownsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListCountdownsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListCountdownsResponse& out);
inline bool operator==(const ::tokuly::plans::v1::ListCountdownsResponse& a, const ::tokuly::plans::v1::ListCountdownsResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::ListCountdownsResponse& a, const ::tokuly::plans::v1::ListCountdownsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListExpensesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListExpensesRequest& out);
inline bool operator==(const ::tokuly::plans::v1::ListExpensesRequest& a, const ::tokuly::plans::v1::ListExpensesRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::ListExpensesRequest& a, const ::tokuly::plans::v1::ListExpensesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListExpensesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListExpensesResponse& out);
inline bool operator==(const ::tokuly::plans::v1::ListExpensesResponse& a, const ::tokuly::plans::v1::ListExpensesResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::ListExpensesResponse& a, const ::tokuly::plans::v1::ListExpensesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListFreeAlertsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListFreeAlertsRequest& out);
inline bool operator==(const ::tokuly::plans::v1::ListFreeAlertsRequest& a, const ::tokuly::plans::v1::ListFreeAlertsRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::ListFreeAlertsRequest& a, const ::tokuly::plans::v1::ListFreeAlertsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListFreeAlertsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListFreeAlertsResponse& out);
inline bool operator==(const ::tokuly::plans::v1::ListFreeAlertsResponse& a, const ::tokuly::plans::v1::ListFreeAlertsResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::ListFreeAlertsResponse& a, const ::tokuly::plans::v1::ListFreeAlertsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListFreeAnswersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListFreeAnswersRequest& out);
inline bool operator==(const ::tokuly::plans::v1::ListFreeAnswersRequest& a, const ::tokuly::plans::v1::ListFreeAnswersRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::ListFreeAnswersRequest& a, const ::tokuly::plans::v1::ListFreeAnswersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListFreeAnswersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListFreeAnswersResponse& out);
inline bool operator==(const ::tokuly::plans::v1::ListFreeAnswersResponse& a, const ::tokuly::plans::v1::ListFreeAnswersResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::ListFreeAnswersResponse& a, const ::tokuly::plans::v1::ListFreeAnswersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListFreeFriendsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListFreeFriendsRequest& out);
inline bool operator==(const ::tokuly::plans::v1::ListFreeFriendsRequest& a, const ::tokuly::plans::v1::ListFreeFriendsRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::ListFreeFriendsRequest& a, const ::tokuly::plans::v1::ListFreeFriendsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListFreeFriendsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListFreeFriendsResponse& out);
inline bool operator==(const ::tokuly::plans::v1::ListFreeFriendsResponse& a, const ::tokuly::plans::v1::ListFreeFriendsResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::ListFreeFriendsResponse& a, const ::tokuly::plans::v1::ListFreeFriendsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListPlansRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListPlansRequest& out);
inline bool operator==(const ::tokuly::plans::v1::ListPlansRequest& a, const ::tokuly::plans::v1::ListPlansRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::ListPlansRequest& a, const ::tokuly::plans::v1::ListPlansRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListPlansResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListPlansResponse& out);
inline bool operator==(const ::tokuly::plans::v1::ListPlansResponse& a, const ::tokuly::plans::v1::ListPlansResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::ListPlansResponse& a, const ::tokuly::plans::v1::ListPlansResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListPollsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListPollsRequest& out);
inline bool operator==(const ::tokuly::plans::v1::ListPollsRequest& a, const ::tokuly::plans::v1::ListPollsRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::ListPollsRequest& a, const ::tokuly::plans::v1::ListPollsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListPollsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListPollsResponse& out);
inline bool operator==(const ::tokuly::plans::v1::ListPollsResponse& a, const ::tokuly::plans::v1::ListPollsResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::ListPollsResponse& a, const ::tokuly::plans::v1::ListPollsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Milestone& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Milestone& out);
inline bool operator==(const ::tokuly::plans::v1::Milestone& a, const ::tokuly::plans::v1::Milestone& b);
inline bool operator!=(const ::tokuly::plans::v1::Milestone& a, const ::tokuly::plans::v1::Milestone& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Plan& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Plan& out);
inline bool operator==(const ::tokuly::plans::v1::Plan& a, const ::tokuly::plans::v1::Plan& b);
inline bool operator!=(const ::tokuly::plans::v1::Plan& a, const ::tokuly::plans::v1::Plan& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlanChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanChanged& out);
inline bool operator==(const ::tokuly::plans::v1::PlanChanged& a, const ::tokuly::plans::v1::PlanChanged& b);
inline bool operator!=(const ::tokuly::plans::v1::PlanChanged& a, const ::tokuly::plans::v1::PlanChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlanCounts& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanCounts& out);
inline bool operator==(const ::tokuly::plans::v1::PlanCounts& a, const ::tokuly::plans::v1::PlanCounts& b);
inline bool operator!=(const ::tokuly::plans::v1::PlanCounts& a, const ::tokuly::plans::v1::PlanCounts& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlanParticipant& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanParticipant& out);
inline bool operator==(const ::tokuly::plans::v1::PlanParticipant& a, const ::tokuly::plans::v1::PlanParticipant& b);
inline bool operator!=(const ::tokuly::plans::v1::PlanParticipant& a, const ::tokuly::plans::v1::PlanParticipant& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlanPlace& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanPlace& out);
inline bool operator==(const ::tokuly::plans::v1::PlanPlace& a, const ::tokuly::plans::v1::PlanPlace& b);
inline bool operator!=(const ::tokuly::plans::v1::PlanPlace& a, const ::tokuly::plans::v1::PlanPlace& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlanRsvpChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanRsvpChanged& out);
inline bool operator==(const ::tokuly::plans::v1::PlanRsvpChanged& a, const ::tokuly::plans::v1::PlanRsvpChanged& b);
inline bool operator!=(const ::tokuly::plans::v1::PlanRsvpChanged& a, const ::tokuly::plans::v1::PlanRsvpChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlanTime& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanTime& out);
inline bool operator==(const ::tokuly::plans::v1::PlanTime& a, const ::tokuly::plans::v1::PlanTime& b);
inline bool operator!=(const ::tokuly::plans::v1::PlanTime& a, const ::tokuly::plans::v1::PlanTime& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlansEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlansEvent& out);
inline bool operator==(const ::tokuly::plans::v1::PlansEvent& a, const ::tokuly::plans::v1::PlansEvent& b);
inline bool operator!=(const ::tokuly::plans::v1::PlansEvent& a, const ::tokuly::plans::v1::PlansEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlansSettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlansSettings& out);
inline bool operator==(const ::tokuly::plans::v1::PlansSettings& a, const ::tokuly::plans::v1::PlansSettings& b);
inline bool operator!=(const ::tokuly::plans::v1::PlansSettings& a, const ::tokuly::plans::v1::PlansSettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Poll& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Poll& out);
inline bool operator==(const ::tokuly::plans::v1::Poll& a, const ::tokuly::plans::v1::Poll& b);
inline bool operator!=(const ::tokuly::plans::v1::Poll& a, const ::tokuly::plans::v1::Poll& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PollChanged& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PollChanged& out);
inline bool operator==(const ::tokuly::plans::v1::PollChanged& a, const ::tokuly::plans::v1::PollChanged& b);
inline bool operator!=(const ::tokuly::plans::v1::PollChanged& a, const ::tokuly::plans::v1::PollChanged& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PollParticipant& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PollParticipant& out);
inline bool operator==(const ::tokuly::plans::v1::PollParticipant& a, const ::tokuly::plans::v1::PollParticipant& b);
inline bool operator!=(const ::tokuly::plans::v1::PollParticipant& a, const ::tokuly::plans::v1::PollParticipant& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PollSlot& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PollSlot& out);
inline bool operator==(const ::tokuly::plans::v1::PollSlot& a, const ::tokuly::plans::v1::PollSlot& b);
inline bool operator!=(const ::tokuly::plans::v1::PollSlot& a, const ::tokuly::plans::v1::PollSlot& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PollSlotInput& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PollSlotInput& out);
inline bool operator==(const ::tokuly::plans::v1::PollSlotInput& a, const ::tokuly::plans::v1::PollSlotInput& b);
inline bool operator!=(const ::tokuly::plans::v1::PollSlotInput& a, const ::tokuly::plans::v1::PollSlotInput& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PollSlotTally& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PollSlotTally& out);
inline bool operator==(const ::tokuly::plans::v1::PollSlotTally& a, const ::tokuly::plans::v1::PollSlotTally& b);
inline bool operator!=(const ::tokuly::plans::v1::PollSlotTally& a, const ::tokuly::plans::v1::PollSlotTally& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemindPollParticipantsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemindPollParticipantsRequest& out);
inline bool operator==(const ::tokuly::plans::v1::RemindPollParticipantsRequest& a, const ::tokuly::plans::v1::RemindPollParticipantsRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::RemindPollParticipantsRequest& a, const ::tokuly::plans::v1::RemindPollParticipantsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemindPollParticipantsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemindPollParticipantsResponse& out);
inline bool operator==(const ::tokuly::plans::v1::RemindPollParticipantsResponse& a, const ::tokuly::plans::v1::RemindPollParticipantsResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::RemindPollParticipantsResponse& a, const ::tokuly::plans::v1::RemindPollParticipantsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemoveChecklistItemRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemoveChecklistItemRequest& out);
inline bool operator==(const ::tokuly::plans::v1::RemoveChecklistItemRequest& a, const ::tokuly::plans::v1::RemoveChecklistItemRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::RemoveChecklistItemRequest& a, const ::tokuly::plans::v1::RemoveChecklistItemRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemoveChecklistItemResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemoveChecklistItemResponse& out);
inline bool operator==(const ::tokuly::plans::v1::RemoveChecklistItemResponse& a, const ::tokuly::plans::v1::RemoveChecklistItemResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::RemoveChecklistItemResponse& a, const ::tokuly::plans::v1::RemoveChecklistItemResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemoveExpenseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemoveExpenseRequest& out);
inline bool operator==(const ::tokuly::plans::v1::RemoveExpenseRequest& a, const ::tokuly::plans::v1::RemoveExpenseRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::RemoveExpenseRequest& a, const ::tokuly::plans::v1::RemoveExpenseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemoveExpenseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemoveExpenseResponse& out);
inline bool operator==(const ::tokuly::plans::v1::RemoveExpenseResponse& a, const ::tokuly::plans::v1::RemoveExpenseResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::RemoveExpenseResponse& a, const ::tokuly::plans::v1::RemoveExpenseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemovePlanParticipantRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemovePlanParticipantRequest& out);
inline bool operator==(const ::tokuly::plans::v1::RemovePlanParticipantRequest& a, const ::tokuly::plans::v1::RemovePlanParticipantRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::RemovePlanParticipantRequest& a, const ::tokuly::plans::v1::RemovePlanParticipantRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemovePlanParticipantResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemovePlanParticipantResponse& out);
inline bool operator==(const ::tokuly::plans::v1::RemovePlanParticipantResponse& a, const ::tokuly::plans::v1::RemovePlanParticipantResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::RemovePlanParticipantResponse& a, const ::tokuly::plans::v1::RemovePlanParticipantResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemovePollParticipantRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemovePollParticipantRequest& out);
inline bool operator==(const ::tokuly::plans::v1::RemovePollParticipantRequest& a, const ::tokuly::plans::v1::RemovePollParticipantRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::RemovePollParticipantRequest& a, const ::tokuly::plans::v1::RemovePollParticipantRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemovePollParticipantResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemovePollParticipantResponse& out);
inline bool operator==(const ::tokuly::plans::v1::RemovePollParticipantResponse& a, const ::tokuly::plans::v1::RemovePollParticipantResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::RemovePollParticipantResponse& a, const ::tokuly::plans::v1::RemovePollParticipantResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemoveSettlementRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemoveSettlementRequest& out);
inline bool operator==(const ::tokuly::plans::v1::RemoveSettlementRequest& a, const ::tokuly::plans::v1::RemoveSettlementRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::RemoveSettlementRequest& a, const ::tokuly::plans::v1::RemoveSettlementRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemoveSettlementResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemoveSettlementResponse& out);
inline bool operator==(const ::tokuly::plans::v1::RemoveSettlementResponse& a, const ::tokuly::plans::v1::RemoveSettlementResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::RemoveSettlementResponse& a, const ::tokuly::plans::v1::RemoveSettlementResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ReopenPollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ReopenPollRequest& out);
inline bool operator==(const ::tokuly::plans::v1::ReopenPollRequest& a, const ::tokuly::plans::v1::ReopenPollRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::ReopenPollRequest& a, const ::tokuly::plans::v1::ReopenPollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ReopenPollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ReopenPollResponse& out);
inline bool operator==(const ::tokuly::plans::v1::ReopenPollResponse& a, const ::tokuly::plans::v1::ReopenPollResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::ReopenPollResponse& a, const ::tokuly::plans::v1::ReopenPollResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RespondCoupleInviteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RespondCoupleInviteRequest& out);
inline bool operator==(const ::tokuly::plans::v1::RespondCoupleInviteRequest& a, const ::tokuly::plans::v1::RespondCoupleInviteRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::RespondCoupleInviteRequest& a, const ::tokuly::plans::v1::RespondCoupleInviteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RespondCoupleInviteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RespondCoupleInviteResponse& out);
inline bool operator==(const ::tokuly::plans::v1::RespondCoupleInviteResponse& a, const ::tokuly::plans::v1::RespondCoupleInviteResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::RespondCoupleInviteResponse& a, const ::tokuly::plans::v1::RespondCoupleInviteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RespondToPlanRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RespondToPlanRequest& out);
inline bool operator==(const ::tokuly::plans::v1::RespondToPlanRequest& a, const ::tokuly::plans::v1::RespondToPlanRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::RespondToPlanRequest& a, const ::tokuly::plans::v1::RespondToPlanRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RespondToPlanResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RespondToPlanResponse& out);
inline bool operator==(const ::tokuly::plans::v1::RespondToPlanResponse& a, const ::tokuly::plans::v1::RespondToPlanResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::RespondToPlanResponse& a, const ::tokuly::plans::v1::RespondToPlanResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SetFreeAlertRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SetFreeAlertRequest& out);
inline bool operator==(const ::tokuly::plans::v1::SetFreeAlertRequest& a, const ::tokuly::plans::v1::SetFreeAlertRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::SetFreeAlertRequest& a, const ::tokuly::plans::v1::SetFreeAlertRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SetFreeAlertResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SetFreeAlertResponse& out);
inline bool operator==(const ::tokuly::plans::v1::SetFreeAlertResponse& a, const ::tokuly::plans::v1::SetFreeAlertResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::SetFreeAlertResponse& a, const ::tokuly::plans::v1::SetFreeAlertResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SetFreeStatusRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SetFreeStatusRequest& out);
inline bool operator==(const ::tokuly::plans::v1::SetFreeStatusRequest& a, const ::tokuly::plans::v1::SetFreeStatusRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::SetFreeStatusRequest& a, const ::tokuly::plans::v1::SetFreeStatusRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SetFreeStatusResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SetFreeStatusResponse& out);
inline bool operator==(const ::tokuly::plans::v1::SetFreeStatusResponse& a, const ::tokuly::plans::v1::SetFreeStatusResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::SetFreeStatusResponse& a, const ::tokuly::plans::v1::SetFreeStatusResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SetPlanRoleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SetPlanRoleRequest& out);
inline bool operator==(const ::tokuly::plans::v1::SetPlanRoleRequest& a, const ::tokuly::plans::v1::SetPlanRoleRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::SetPlanRoleRequest& a, const ::tokuly::plans::v1::SetPlanRoleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SetPlanRoleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SetPlanRoleResponse& out);
inline bool operator==(const ::tokuly::plans::v1::SetPlanRoleResponse& a, const ::tokuly::plans::v1::SetPlanRoleResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::SetPlanRoleResponse& a, const ::tokuly::plans::v1::SetPlanRoleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SettleTransferRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SettleTransferRequest& out);
inline bool operator==(const ::tokuly::plans::v1::SettleTransferRequest& a, const ::tokuly::plans::v1::SettleTransferRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::SettleTransferRequest& a, const ::tokuly::plans::v1::SettleTransferRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SettleTransferResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SettleTransferResponse& out);
inline bool operator==(const ::tokuly::plans::v1::SettleTransferResponse& a, const ::tokuly::plans::v1::SettleTransferResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::SettleTransferResponse& a, const ::tokuly::plans::v1::SettleTransferResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Settlement& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Settlement& out);
inline bool operator==(const ::tokuly::plans::v1::Settlement& a, const ::tokuly::plans::v1::Settlement& b);
inline bool operator!=(const ::tokuly::plans::v1::Settlement& a, const ::tokuly::plans::v1::Settlement& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SlotAnswer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SlotAnswer& out);
inline bool operator==(const ::tokuly::plans::v1::SlotAnswer& a, const ::tokuly::plans::v1::SlotAnswer& b);
inline bool operator!=(const ::tokuly::plans::v1::SlotAnswer& a, const ::tokuly::plans::v1::SlotAnswer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::StartFriendshipCounterRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::StartFriendshipCounterRequest& out);
inline bool operator==(const ::tokuly::plans::v1::StartFriendshipCounterRequest& a, const ::tokuly::plans::v1::StartFriendshipCounterRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::StartFriendshipCounterRequest& a, const ::tokuly::plans::v1::StartFriendshipCounterRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::StartFriendshipCounterResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::StartFriendshipCounterResponse& out);
inline bool operator==(const ::tokuly::plans::v1::StartFriendshipCounterResponse& a, const ::tokuly::plans::v1::StartFriendshipCounterResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::StartFriendshipCounterResponse& a, const ::tokuly::plans::v1::StartFriendshipCounterResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Transfer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Transfer& out);
inline bool operator==(const ::tokuly::plans::v1::Transfer& a, const ::tokuly::plans::v1::Transfer& b);
inline bool operator!=(const ::tokuly::plans::v1::Transfer& a, const ::tokuly::plans::v1::Transfer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateAnniversaryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateAnniversaryRequest& out);
inline bool operator==(const ::tokuly::plans::v1::UpdateAnniversaryRequest& a, const ::tokuly::plans::v1::UpdateAnniversaryRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::UpdateAnniversaryRequest& a, const ::tokuly::plans::v1::UpdateAnniversaryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateAnniversaryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateAnniversaryResponse& out);
inline bool operator==(const ::tokuly::plans::v1::UpdateAnniversaryResponse& a, const ::tokuly::plans::v1::UpdateAnniversaryResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::UpdateAnniversaryResponse& a, const ::tokuly::plans::v1::UpdateAnniversaryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateChecklistItemRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateChecklistItemRequest& out);
inline bool operator==(const ::tokuly::plans::v1::UpdateChecklistItemRequest& a, const ::tokuly::plans::v1::UpdateChecklistItemRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::UpdateChecklistItemRequest& a, const ::tokuly::plans::v1::UpdateChecklistItemRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateChecklistItemResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateChecklistItemResponse& out);
inline bool operator==(const ::tokuly::plans::v1::UpdateChecklistItemResponse& a, const ::tokuly::plans::v1::UpdateChecklistItemResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::UpdateChecklistItemResponse& a, const ::tokuly::plans::v1::UpdateChecklistItemResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateCountdownRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateCountdownRequest& out);
inline bool operator==(const ::tokuly::plans::v1::UpdateCountdownRequest& a, const ::tokuly::plans::v1::UpdateCountdownRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::UpdateCountdownRequest& a, const ::tokuly::plans::v1::UpdateCountdownRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateCountdownResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateCountdownResponse& out);
inline bool operator==(const ::tokuly::plans::v1::UpdateCountdownResponse& a, const ::tokuly::plans::v1::UpdateCountdownResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::UpdateCountdownResponse& a, const ::tokuly::plans::v1::UpdateCountdownResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateExpenseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateExpenseRequest& out);
inline bool operator==(const ::tokuly::plans::v1::UpdateExpenseRequest& a, const ::tokuly::plans::v1::UpdateExpenseRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::UpdateExpenseRequest& a, const ::tokuly::plans::v1::UpdateExpenseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateExpenseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateExpenseResponse& out);
inline bool operator==(const ::tokuly::plans::v1::UpdateExpenseResponse& a, const ::tokuly::plans::v1::UpdateExpenseResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::UpdateExpenseResponse& a, const ::tokuly::plans::v1::UpdateExpenseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdatePlanRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdatePlanRequest& out);
inline bool operator==(const ::tokuly::plans::v1::UpdatePlanRequest& a, const ::tokuly::plans::v1::UpdatePlanRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::UpdatePlanRequest& a, const ::tokuly::plans::v1::UpdatePlanRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdatePlanResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdatePlanResponse& out);
inline bool operator==(const ::tokuly::plans::v1::UpdatePlanResponse& a, const ::tokuly::plans::v1::UpdatePlanResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::UpdatePlanResponse& a, const ::tokuly::plans::v1::UpdatePlanResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdatePlansSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdatePlansSettingsRequest& out);
inline bool operator==(const ::tokuly::plans::v1::UpdatePlansSettingsRequest& a, const ::tokuly::plans::v1::UpdatePlansSettingsRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::UpdatePlansSettingsRequest& a, const ::tokuly::plans::v1::UpdatePlansSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdatePlansSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdatePlansSettingsResponse& out);
inline bool operator==(const ::tokuly::plans::v1::UpdatePlansSettingsResponse& a, const ::tokuly::plans::v1::UpdatePlansSettingsResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::UpdatePlansSettingsResponse& a, const ::tokuly::plans::v1::UpdatePlansSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdatePollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdatePollRequest& out);
inline bool operator==(const ::tokuly::plans::v1::UpdatePollRequest& a, const ::tokuly::plans::v1::UpdatePollRequest& b);
inline bool operator!=(const ::tokuly::plans::v1::UpdatePollRequest& a, const ::tokuly::plans::v1::UpdatePollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdatePollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdatePollResponse& out);
inline bool operator==(const ::tokuly::plans::v1::UpdatePollResponse& a, const ::tokuly::plans::v1::UpdatePollResponse& b);
inline bool operator!=(const ::tokuly::plans::v1::UpdatePollResponse& a, const ::tokuly::plans::v1::UpdatePollResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::AnniversaryKind value) {
  switch (value) {
    case ::tokuly::plans::v1::AnniversaryKind::ANNIVERSARY_KIND_UNSPECIFIED: return ::tokuly::Json("ANNIVERSARY_KIND_UNSPECIFIED");
    case ::tokuly::plans::v1::AnniversaryKind::ANNIVERSARY_KIND_FRIENDSHIP: return ::tokuly::Json("ANNIVERSARY_KIND_FRIENDSHIP");
    case ::tokuly::plans::v1::AnniversaryKind::ANNIVERSARY_KIND_COUPLE: return ::tokuly::Json("ANNIVERSARY_KIND_COUPLE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AnniversaryKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ANNIVERSARY_KIND_UNSPECIFIED") { out = ::tokuly::plans::v1::AnniversaryKind::ANNIVERSARY_KIND_UNSPECIFIED; return; }
    if (name == "ANNIVERSARY_KIND_FRIENDSHIP") { out = ::tokuly::plans::v1::AnniversaryKind::ANNIVERSARY_KIND_FRIENDSHIP; return; }
    if (name == "ANNIVERSARY_KIND_COUPLE") { out = ::tokuly::plans::v1::AnniversaryKind::ANNIVERSARY_KIND_COUPLE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::AnniversaryKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::AnniversaryStatus value) {
  switch (value) {
    case ::tokuly::plans::v1::AnniversaryStatus::ANNIVERSARY_STATUS_UNSPECIFIED: return ::tokuly::Json("ANNIVERSARY_STATUS_UNSPECIFIED");
    case ::tokuly::plans::v1::AnniversaryStatus::ANNIVERSARY_STATUS_PENDING: return ::tokuly::Json("ANNIVERSARY_STATUS_PENDING");
    case ::tokuly::plans::v1::AnniversaryStatus::ANNIVERSARY_STATUS_ACTIVE: return ::tokuly::Json("ANNIVERSARY_STATUS_ACTIVE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AnniversaryStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ANNIVERSARY_STATUS_UNSPECIFIED") { out = ::tokuly::plans::v1::AnniversaryStatus::ANNIVERSARY_STATUS_UNSPECIFIED; return; }
    if (name == "ANNIVERSARY_STATUS_PENDING") { out = ::tokuly::plans::v1::AnniversaryStatus::ANNIVERSARY_STATUS_PENDING; return; }
    if (name == "ANNIVERSARY_STATUS_ACTIVE") { out = ::tokuly::plans::v1::AnniversaryStatus::ANNIVERSARY_STATUS_ACTIVE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::AnniversaryStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::CalendarEntryKind value) {
  switch (value) {
    case ::tokuly::plans::v1::CalendarEntryKind::CALENDAR_ENTRY_KIND_UNSPECIFIED: return ::tokuly::Json("CALENDAR_ENTRY_KIND_UNSPECIFIED");
    case ::tokuly::plans::v1::CalendarEntryKind::CALENDAR_ENTRY_KIND_PLAN: return ::tokuly::Json("CALENDAR_ENTRY_KIND_PLAN");
    case ::tokuly::plans::v1::CalendarEntryKind::CALENDAR_ENTRY_KIND_POLL_DEADLINE: return ::tokuly::Json("CALENDAR_ENTRY_KIND_POLL_DEADLINE");
    case ::tokuly::plans::v1::CalendarEntryKind::CALENDAR_ENTRY_KIND_COUNTDOWN: return ::tokuly::Json("CALENDAR_ENTRY_KIND_COUNTDOWN");
    case ::tokuly::plans::v1::CalendarEntryKind::CALENDAR_ENTRY_KIND_ANNIVERSARY: return ::tokuly::Json("CALENDAR_ENTRY_KIND_ANNIVERSARY");
    case ::tokuly::plans::v1::CalendarEntryKind::CALENDAR_ENTRY_KIND_BIRTHDAY: return ::tokuly::Json("CALENDAR_ENTRY_KIND_BIRTHDAY");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CalendarEntryKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CALENDAR_ENTRY_KIND_UNSPECIFIED") { out = ::tokuly::plans::v1::CalendarEntryKind::CALENDAR_ENTRY_KIND_UNSPECIFIED; return; }
    if (name == "CALENDAR_ENTRY_KIND_PLAN") { out = ::tokuly::plans::v1::CalendarEntryKind::CALENDAR_ENTRY_KIND_PLAN; return; }
    if (name == "CALENDAR_ENTRY_KIND_POLL_DEADLINE") { out = ::tokuly::plans::v1::CalendarEntryKind::CALENDAR_ENTRY_KIND_POLL_DEADLINE; return; }
    if (name == "CALENDAR_ENTRY_KIND_COUNTDOWN") { out = ::tokuly::plans::v1::CalendarEntryKind::CALENDAR_ENTRY_KIND_COUNTDOWN; return; }
    if (name == "CALENDAR_ENTRY_KIND_ANNIVERSARY") { out = ::tokuly::plans::v1::CalendarEntryKind::CALENDAR_ENTRY_KIND_ANNIVERSARY; return; }
    if (name == "CALENDAR_ENTRY_KIND_BIRTHDAY") { out = ::tokuly::plans::v1::CalendarEntryKind::CALENDAR_ENTRY_KIND_BIRTHDAY; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::CalendarEntryKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::ChecklistKind value) {
  switch (value) {
    case ::tokuly::plans::v1::ChecklistKind::CHECKLIST_KIND_UNSPECIFIED: return ::tokuly::Json("CHECKLIST_KIND_UNSPECIFIED");
    case ::tokuly::plans::v1::ChecklistKind::CHECKLIST_KIND_BRING: return ::tokuly::Json("CHECKLIST_KIND_BRING");
    case ::tokuly::plans::v1::ChecklistKind::CHECKLIST_KIND_TODO: return ::tokuly::Json("CHECKLIST_KIND_TODO");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ChecklistKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CHECKLIST_KIND_UNSPECIFIED") { out = ::tokuly::plans::v1::ChecklistKind::CHECKLIST_KIND_UNSPECIFIED; return; }
    if (name == "CHECKLIST_KIND_BRING") { out = ::tokuly::plans::v1::ChecklistKind::CHECKLIST_KIND_BRING; return; }
    if (name == "CHECKLIST_KIND_TODO") { out = ::tokuly::plans::v1::ChecklistKind::CHECKLIST_KIND_TODO; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::ChecklistKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::CountdownSharing value) {
  switch (value) {
    case ::tokuly::plans::v1::CountdownSharing::COUNTDOWN_SHARING_UNSPECIFIED: return ::tokuly::Json("COUNTDOWN_SHARING_UNSPECIFIED");
    case ::tokuly::plans::v1::CountdownSharing::COUNTDOWN_SHARING_PRIVATE: return ::tokuly::Json("COUNTDOWN_SHARING_PRIVATE");
    case ::tokuly::plans::v1::CountdownSharing::COUNTDOWN_SHARING_CHOSEN: return ::tokuly::Json("COUNTDOWN_SHARING_CHOSEN");
    case ::tokuly::plans::v1::CountdownSharing::COUNTDOWN_SHARING_PROFILE: return ::tokuly::Json("COUNTDOWN_SHARING_PROFILE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CountdownSharing& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "COUNTDOWN_SHARING_UNSPECIFIED") { out = ::tokuly::plans::v1::CountdownSharing::COUNTDOWN_SHARING_UNSPECIFIED; return; }
    if (name == "COUNTDOWN_SHARING_PRIVATE") { out = ::tokuly::plans::v1::CountdownSharing::COUNTDOWN_SHARING_PRIVATE; return; }
    if (name == "COUNTDOWN_SHARING_CHOSEN") { out = ::tokuly::plans::v1::CountdownSharing::COUNTDOWN_SHARING_CHOSEN; return; }
    if (name == "COUNTDOWN_SHARING_PROFILE") { out = ::tokuly::plans::v1::CountdownSharing::COUNTDOWN_SHARING_PROFILE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::CountdownSharing>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::FreeAudience value) {
  switch (value) {
    case ::tokuly::plans::v1::FreeAudience::FREE_AUDIENCE_UNSPECIFIED: return ::tokuly::Json("FREE_AUDIENCE_UNSPECIFIED");
    case ::tokuly::plans::v1::FreeAudience::FREE_AUDIENCE_FRIENDS: return ::tokuly::Json("FREE_AUDIENCE_FRIENDS");
    case ::tokuly::plans::v1::FreeAudience::FREE_AUDIENCE_BEST_FRIENDS: return ::tokuly::Json("FREE_AUDIENCE_BEST_FRIENDS");
    case ::tokuly::plans::v1::FreeAudience::FREE_AUDIENCE_CHOSEN: return ::tokuly::Json("FREE_AUDIENCE_CHOSEN");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::FreeAudience& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "FREE_AUDIENCE_UNSPECIFIED") { out = ::tokuly::plans::v1::FreeAudience::FREE_AUDIENCE_UNSPECIFIED; return; }
    if (name == "FREE_AUDIENCE_FRIENDS") { out = ::tokuly::plans::v1::FreeAudience::FREE_AUDIENCE_FRIENDS; return; }
    if (name == "FREE_AUDIENCE_BEST_FRIENDS") { out = ::tokuly::plans::v1::FreeAudience::FREE_AUDIENCE_BEST_FRIENDS; return; }
    if (name == "FREE_AUDIENCE_CHOSEN") { out = ::tokuly::plans::v1::FreeAudience::FREE_AUDIENCE_CHOSEN; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::FreeAudience>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::FreeWindow value) {
  switch (value) {
    case ::tokuly::plans::v1::FreeWindow::FREE_WINDOW_UNSPECIFIED: return ::tokuly::Json("FREE_WINDOW_UNSPECIFIED");
    case ::tokuly::plans::v1::FreeWindow::FREE_WINDOW_NOW: return ::tokuly::Json("FREE_WINDOW_NOW");
    case ::tokuly::plans::v1::FreeWindow::FREE_WINDOW_TODAY: return ::tokuly::Json("FREE_WINDOW_TODAY");
    case ::tokuly::plans::v1::FreeWindow::FREE_WINDOW_TONIGHT: return ::tokuly::Json("FREE_WINDOW_TONIGHT");
    case ::tokuly::plans::v1::FreeWindow::FREE_WINDOW_WEEKEND: return ::tokuly::Json("FREE_WINDOW_WEEKEND");
    case ::tokuly::plans::v1::FreeWindow::FREE_WINDOW_CUSTOM: return ::tokuly::Json("FREE_WINDOW_CUSTOM");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::FreeWindow& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "FREE_WINDOW_UNSPECIFIED") { out = ::tokuly::plans::v1::FreeWindow::FREE_WINDOW_UNSPECIFIED; return; }
    if (name == "FREE_WINDOW_NOW") { out = ::tokuly::plans::v1::FreeWindow::FREE_WINDOW_NOW; return; }
    if (name == "FREE_WINDOW_TODAY") { out = ::tokuly::plans::v1::FreeWindow::FREE_WINDOW_TODAY; return; }
    if (name == "FREE_WINDOW_TONIGHT") { out = ::tokuly::plans::v1::FreeWindow::FREE_WINDOW_TONIGHT; return; }
    if (name == "FREE_WINDOW_WEEKEND") { out = ::tokuly::plans::v1::FreeWindow::FREE_WINDOW_WEEKEND; return; }
    if (name == "FREE_WINDOW_CUSTOM") { out = ::tokuly::plans::v1::FreeWindow::FREE_WINDOW_CUSTOM; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::FreeWindow>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::MilestoneKind value) {
  switch (value) {
    case ::tokuly::plans::v1::MilestoneKind::MILESTONE_KIND_UNSPECIFIED: return ::tokuly::Json("MILESTONE_KIND_UNSPECIFIED");
    case ::tokuly::plans::v1::MilestoneKind::MILESTONE_KIND_DAYS: return ::tokuly::Json("MILESTONE_KIND_DAYS");
    case ::tokuly::plans::v1::MilestoneKind::MILESTONE_KIND_HALF_YEAR: return ::tokuly::Json("MILESTONE_KIND_HALF_YEAR");
    case ::tokuly::plans::v1::MilestoneKind::MILESTONE_KIND_YEARS: return ::tokuly::Json("MILESTONE_KIND_YEARS");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::MilestoneKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "MILESTONE_KIND_UNSPECIFIED") { out = ::tokuly::plans::v1::MilestoneKind::MILESTONE_KIND_UNSPECIFIED; return; }
    if (name == "MILESTONE_KIND_DAYS") { out = ::tokuly::plans::v1::MilestoneKind::MILESTONE_KIND_DAYS; return; }
    if (name == "MILESTONE_KIND_HALF_YEAR") { out = ::tokuly::plans::v1::MilestoneKind::MILESTONE_KIND_HALF_YEAR; return; }
    if (name == "MILESTONE_KIND_YEARS") { out = ::tokuly::plans::v1::MilestoneKind::MILESTONE_KIND_YEARS; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::MilestoneKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::PlanChange value) {
  switch (value) {
    case ::tokuly::plans::v1::PlanChange::PLAN_CHANGE_UNSPECIFIED: return ::tokuly::Json("PLAN_CHANGE_UNSPECIFIED");
    case ::tokuly::plans::v1::PlanChange::PLAN_CHANGE_INVITED: return ::tokuly::Json("PLAN_CHANGE_INVITED");
    case ::tokuly::plans::v1::PlanChange::PLAN_CHANGE_UPDATED: return ::tokuly::Json("PLAN_CHANGE_UPDATED");
    case ::tokuly::plans::v1::PlanChange::PLAN_CHANGE_CANCELLED: return ::tokuly::Json("PLAN_CHANGE_CANCELLED");
    case ::tokuly::plans::v1::PlanChange::PLAN_CHANGE_PARTICIPANTS: return ::tokuly::Json("PLAN_CHANGE_PARTICIPANTS");
    case ::tokuly::plans::v1::PlanChange::PLAN_CHANGE_REMOVED: return ::tokuly::Json("PLAN_CHANGE_REMOVED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanChange& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PLAN_CHANGE_UNSPECIFIED") { out = ::tokuly::plans::v1::PlanChange::PLAN_CHANGE_UNSPECIFIED; return; }
    if (name == "PLAN_CHANGE_INVITED") { out = ::tokuly::plans::v1::PlanChange::PLAN_CHANGE_INVITED; return; }
    if (name == "PLAN_CHANGE_UPDATED") { out = ::tokuly::plans::v1::PlanChange::PLAN_CHANGE_UPDATED; return; }
    if (name == "PLAN_CHANGE_CANCELLED") { out = ::tokuly::plans::v1::PlanChange::PLAN_CHANGE_CANCELLED; return; }
    if (name == "PLAN_CHANGE_PARTICIPANTS") { out = ::tokuly::plans::v1::PlanChange::PLAN_CHANGE_PARTICIPANTS; return; }
    if (name == "PLAN_CHANGE_REMOVED") { out = ::tokuly::plans::v1::PlanChange::PLAN_CHANGE_REMOVED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::PlanChange>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::PlanListFilter value) {
  switch (value) {
    case ::tokuly::plans::v1::PlanListFilter::PLAN_LIST_FILTER_UNSPECIFIED: return ::tokuly::Json("PLAN_LIST_FILTER_UNSPECIFIED");
    case ::tokuly::plans::v1::PlanListFilter::PLAN_LIST_FILTER_UPCOMING: return ::tokuly::Json("PLAN_LIST_FILTER_UPCOMING");
    case ::tokuly::plans::v1::PlanListFilter::PLAN_LIST_FILTER_INVITED: return ::tokuly::Json("PLAN_LIST_FILTER_INVITED");
    case ::tokuly::plans::v1::PlanListFilter::PLAN_LIST_FILTER_PAST: return ::tokuly::Json("PLAN_LIST_FILTER_PAST");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanListFilter& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PLAN_LIST_FILTER_UNSPECIFIED") { out = ::tokuly::plans::v1::PlanListFilter::PLAN_LIST_FILTER_UNSPECIFIED; return; }
    if (name == "PLAN_LIST_FILTER_UPCOMING") { out = ::tokuly::plans::v1::PlanListFilter::PLAN_LIST_FILTER_UPCOMING; return; }
    if (name == "PLAN_LIST_FILTER_INVITED") { out = ::tokuly::plans::v1::PlanListFilter::PLAN_LIST_FILTER_INVITED; return; }
    if (name == "PLAN_LIST_FILTER_PAST") { out = ::tokuly::plans::v1::PlanListFilter::PLAN_LIST_FILTER_PAST; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::PlanListFilter>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::PlanRole value) {
  switch (value) {
    case ::tokuly::plans::v1::PlanRole::PLAN_ROLE_UNSPECIFIED: return ::tokuly::Json("PLAN_ROLE_UNSPECIFIED");
    case ::tokuly::plans::v1::PlanRole::PLAN_ROLE_HOST: return ::tokuly::Json("PLAN_ROLE_HOST");
    case ::tokuly::plans::v1::PlanRole::PLAN_ROLE_CO_HOST: return ::tokuly::Json("PLAN_ROLE_CO_HOST");
    case ::tokuly::plans::v1::PlanRole::PLAN_ROLE_GUEST: return ::tokuly::Json("PLAN_ROLE_GUEST");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanRole& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PLAN_ROLE_UNSPECIFIED") { out = ::tokuly::plans::v1::PlanRole::PLAN_ROLE_UNSPECIFIED; return; }
    if (name == "PLAN_ROLE_HOST") { out = ::tokuly::plans::v1::PlanRole::PLAN_ROLE_HOST; return; }
    if (name == "PLAN_ROLE_CO_HOST") { out = ::tokuly::plans::v1::PlanRole::PLAN_ROLE_CO_HOST; return; }
    if (name == "PLAN_ROLE_GUEST") { out = ::tokuly::plans::v1::PlanRole::PLAN_ROLE_GUEST; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::PlanRole>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::PlanStatus value) {
  switch (value) {
    case ::tokuly::plans::v1::PlanStatus::PLAN_STATUS_UNSPECIFIED: return ::tokuly::Json("PLAN_STATUS_UNSPECIFIED");
    case ::tokuly::plans::v1::PlanStatus::PLAN_STATUS_ACTIVE: return ::tokuly::Json("PLAN_STATUS_ACTIVE");
    case ::tokuly::plans::v1::PlanStatus::PLAN_STATUS_CANCELLED: return ::tokuly::Json("PLAN_STATUS_CANCELLED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PLAN_STATUS_UNSPECIFIED") { out = ::tokuly::plans::v1::PlanStatus::PLAN_STATUS_UNSPECIFIED; return; }
    if (name == "PLAN_STATUS_ACTIVE") { out = ::tokuly::plans::v1::PlanStatus::PLAN_STATUS_ACTIVE; return; }
    if (name == "PLAN_STATUS_CANCELLED") { out = ::tokuly::plans::v1::PlanStatus::PLAN_STATUS_CANCELLED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::PlanStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::PollAnswer value) {
  switch (value) {
    case ::tokuly::plans::v1::PollAnswer::POLL_ANSWER_UNSPECIFIED: return ::tokuly::Json("POLL_ANSWER_UNSPECIFIED");
    case ::tokuly::plans::v1::PollAnswer::POLL_ANSWER_YES: return ::tokuly::Json("POLL_ANSWER_YES");
    case ::tokuly::plans::v1::PollAnswer::POLL_ANSWER_MAYBE: return ::tokuly::Json("POLL_ANSWER_MAYBE");
    case ::tokuly::plans::v1::PollAnswer::POLL_ANSWER_NO: return ::tokuly::Json("POLL_ANSWER_NO");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PollAnswer& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "POLL_ANSWER_UNSPECIFIED") { out = ::tokuly::plans::v1::PollAnswer::POLL_ANSWER_UNSPECIFIED; return; }
    if (name == "POLL_ANSWER_YES") { out = ::tokuly::plans::v1::PollAnswer::POLL_ANSWER_YES; return; }
    if (name == "POLL_ANSWER_MAYBE") { out = ::tokuly::plans::v1::PollAnswer::POLL_ANSWER_MAYBE; return; }
    if (name == "POLL_ANSWER_NO") { out = ::tokuly::plans::v1::PollAnswer::POLL_ANSWER_NO; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::PollAnswer>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::PollStatus value) {
  switch (value) {
    case ::tokuly::plans::v1::PollStatus::POLL_STATUS_UNSPECIFIED: return ::tokuly::Json("POLL_STATUS_UNSPECIFIED");
    case ::tokuly::plans::v1::PollStatus::POLL_STATUS_OPEN: return ::tokuly::Json("POLL_STATUS_OPEN");
    case ::tokuly::plans::v1::PollStatus::POLL_STATUS_CLOSED: return ::tokuly::Json("POLL_STATUS_CLOSED");
    case ::tokuly::plans::v1::PollStatus::POLL_STATUS_FINALIZED: return ::tokuly::Json("POLL_STATUS_FINALIZED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PollStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "POLL_STATUS_UNSPECIFIED") { out = ::tokuly::plans::v1::PollStatus::POLL_STATUS_UNSPECIFIED; return; }
    if (name == "POLL_STATUS_OPEN") { out = ::tokuly::plans::v1::PollStatus::POLL_STATUS_OPEN; return; }
    if (name == "POLL_STATUS_CLOSED") { out = ::tokuly::plans::v1::PollStatus::POLL_STATUS_CLOSED; return; }
    if (name == "POLL_STATUS_FINALIZED") { out = ::tokuly::plans::v1::PollStatus::POLL_STATUS_FINALIZED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::PollStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::Rsvp value) {
  switch (value) {
    case ::tokuly::plans::v1::Rsvp::RSVP_UNSPECIFIED: return ::tokuly::Json("RSVP_UNSPECIFIED");
    case ::tokuly::plans::v1::Rsvp::RSVP_INVITED: return ::tokuly::Json("RSVP_INVITED");
    case ::tokuly::plans::v1::Rsvp::RSVP_GOING: return ::tokuly::Json("RSVP_GOING");
    case ::tokuly::plans::v1::Rsvp::RSVP_MAYBE: return ::tokuly::Json("RSVP_MAYBE");
    case ::tokuly::plans::v1::Rsvp::RSVP_DECLINED: return ::tokuly::Json("RSVP_DECLINED");
    case ::tokuly::plans::v1::Rsvp::RSVP_WAITLISTED: return ::tokuly::Json("RSVP_WAITLISTED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Rsvp& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "RSVP_UNSPECIFIED") { out = ::tokuly::plans::v1::Rsvp::RSVP_UNSPECIFIED; return; }
    if (name == "RSVP_INVITED") { out = ::tokuly::plans::v1::Rsvp::RSVP_INVITED; return; }
    if (name == "RSVP_GOING") { out = ::tokuly::plans::v1::Rsvp::RSVP_GOING; return; }
    if (name == "RSVP_MAYBE") { out = ::tokuly::plans::v1::Rsvp::RSVP_MAYBE; return; }
    if (name == "RSVP_DECLINED") { out = ::tokuly::plans::v1::Rsvp::RSVP_DECLINED; return; }
    if (name == "RSVP_WAITLISTED") { out = ::tokuly::plans::v1::Rsvp::RSVP_WAITLISTED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::Rsvp>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::plans::v1::SplitMethod value) {
  switch (value) {
    case ::tokuly::plans::v1::SplitMethod::SPLIT_METHOD_UNSPECIFIED: return ::tokuly::Json("SPLIT_METHOD_UNSPECIFIED");
    case ::tokuly::plans::v1::SplitMethod::SPLIT_METHOD_EQUAL: return ::tokuly::Json("SPLIT_METHOD_EQUAL");
    case ::tokuly::plans::v1::SplitMethod::SPLIT_METHOD_EXACT: return ::tokuly::Json("SPLIT_METHOD_EXACT");
    case ::tokuly::plans::v1::SplitMethod::SPLIT_METHOD_SHARES: return ::tokuly::Json("SPLIT_METHOD_SHARES");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SplitMethod& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SPLIT_METHOD_UNSPECIFIED") { out = ::tokuly::plans::v1::SplitMethod::SPLIT_METHOD_UNSPECIFIED; return; }
    if (name == "SPLIT_METHOD_EQUAL") { out = ::tokuly::plans::v1::SplitMethod::SPLIT_METHOD_EQUAL; return; }
    if (name == "SPLIT_METHOD_EXACT") { out = ::tokuly::plans::v1::SplitMethod::SPLIT_METHOD_EXACT; return; }
    if (name == "SPLIT_METHOD_SHARES") { out = ::tokuly::plans::v1::SplitMethod::SPLIT_METHOD_SHARES; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::plans::v1::SplitMethod>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AddChecklistItemRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AddChecklistItemRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
}
inline bool operator==(const ::tokuly::plans::v1::AddChecklistItemRequest& a, const ::tokuly::plans::v1::AddChecklistItemRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::AddChecklistItemRequest& a, const ::tokuly::plans::v1::AddChecklistItemRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AddChecklistItemResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.item) obj["item"] = toJsonValue(*value.item);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AddChecklistItemResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("item")) fromJsonValue(json["item"], out.item);
}
inline bool operator==(const ::tokuly::plans::v1::AddChecklistItemResponse& a, const ::tokuly::plans::v1::AddChecklistItemResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::AddChecklistItemResponse& a, const ::tokuly::plans::v1::AddChecklistItemResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AddExpenseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (value.expense) obj["expense"] = toJsonValue(*value.expense);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AddExpenseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("expense")) fromJsonValue(json["expense"], out.expense);
}
inline bool operator==(const ::tokuly::plans::v1::AddExpenseRequest& a, const ::tokuly::plans::v1::AddExpenseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::AddExpenseRequest& a, const ::tokuly::plans::v1::AddExpenseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AddExpenseResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.expense) obj["expense"] = toJsonValue(*value.expense);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AddExpenseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("expense")) fromJsonValue(json["expense"], out.expense);
}
inline bool operator==(const ::tokuly::plans::v1::AddExpenseResponse& a, const ::tokuly::plans::v1::AddExpenseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::AddExpenseResponse& a, const ::tokuly::plans::v1::AddExpenseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Anniversary& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.partner) obj["partner"] = toJsonValue(*value.partner);
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  if (value.count_start_day != 0) obj["countStartDay"] = toJsonValue(value.count_start_day);
  if (value.days != 0) obj["days"] = toJsonValue(value.days);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.invited_by_me != 0) obj["invitedByMe"] = toJsonValue(value.invited_by_me);
  if (value.show_on_profile != 0) obj["showOnProfile"] = toJsonValue(value.show_on_profile);
  if (value.partner_shows_on_profile != 0) obj["partnerShowsOnProfile"] = toJsonValue(value.partner_shows_on_profile);
  if (!value.upcoming.empty()) obj["upcoming"] = toJsonValue(value.upcoming);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Anniversary& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("partner")) fromJsonValue(json["partner"], out.partner);
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("countStartDay")) fromJsonValue(json["countStartDay"], out.count_start_day);
  if (json.contains("days")) fromJsonValue(json["days"], out.days);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("invitedByMe")) fromJsonValue(json["invitedByMe"], out.invited_by_me);
  if (json.contains("showOnProfile")) fromJsonValue(json["showOnProfile"], out.show_on_profile);
  if (json.contains("partnerShowsOnProfile")) fromJsonValue(json["partnerShowsOnProfile"], out.partner_shows_on_profile);
  if (json.contains("upcoming")) fromJsonValue(json["upcoming"], out.upcoming);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::plans::v1::Anniversary& a, const ::tokuly::plans::v1::Anniversary& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::Anniversary& a, const ::tokuly::plans::v1::Anniversary& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AnniversaryChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.anniversary) obj["anniversary"] = toJsonValue(*value.anniversary);
  if (!value.ended_anniversary_id.empty()) obj["endedAnniversaryId"] = toJsonValue(value.ended_anniversary_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AnniversaryChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("anniversary")) fromJsonValue(json["anniversary"], out.anniversary);
  if (json.contains("endedAnniversaryId")) fromJsonValue(json["endedAnniversaryId"], out.ended_anniversary_id);
}
inline bool operator==(const ::tokuly::plans::v1::AnniversaryChanged& a, const ::tokuly::plans::v1::AnniversaryChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::AnniversaryChanged& a, const ::tokuly::plans::v1::AnniversaryChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AnswerFreeStatusRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.message.empty()) obj["message"] = toJsonValue(value.message);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AnswerFreeStatusRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
}
inline bool operator==(const ::tokuly::plans::v1::AnswerFreeStatusRequest& a, const ::tokuly::plans::v1::AnswerFreeStatusRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::AnswerFreeStatusRequest& a, const ::tokuly::plans::v1::AnswerFreeStatusRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AnswerFreeStatusResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.answer) obj["answer"] = toJsonValue(*value.answer);
  if (value.status) obj["status"] = toJsonValue(*value.status);
  if (value.plan_draft) obj["planDraft"] = toJsonValue(*value.plan_draft);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AnswerFreeStatusResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("answer")) fromJsonValue(json["answer"], out.answer);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("planDraft")) fromJsonValue(json["planDraft"], out.plan_draft);
}
inline bool operator==(const ::tokuly::plans::v1::AnswerFreeStatusResponse& a, const ::tokuly::plans::v1::AnswerFreeStatusResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::AnswerFreeStatusResponse& a, const ::tokuly::plans::v1::AnswerFreeStatusResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AnswerPollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  if (!value.answers.empty()) obj["answers"] = toJsonValue(value.answers);
  if (!value.comment.empty()) obj["comment"] = toJsonValue(value.comment);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AnswerPollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
  if (json.contains("answers")) fromJsonValue(json["answers"], out.answers);
  if (json.contains("comment")) fromJsonValue(json["comment"], out.comment);
}
inline bool operator==(const ::tokuly::plans::v1::AnswerPollRequest& a, const ::tokuly::plans::v1::AnswerPollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::AnswerPollRequest& a, const ::tokuly::plans::v1::AnswerPollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::AnswerPollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::AnswerPollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
}
inline bool operator==(const ::tokuly::plans::v1::AnswerPollResponse& a, const ::tokuly::plans::v1::AnswerPollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::AnswerPollResponse& a, const ::tokuly::plans::v1::AnswerPollResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Balance& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.paid != 0) obj["paid"] = toJsonValue(value.paid);
  if (value.owed != 0) obj["owed"] = toJsonValue(value.owed);
  if (value.sent != 0) obj["sent"] = toJsonValue(value.sent);
  if (value.received != 0) obj["received"] = toJsonValue(value.received);
  if (value.net != 0) obj["net"] = toJsonValue(value.net);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Balance& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("paid")) fromJsonValue(json["paid"], out.paid);
  if (json.contains("owed")) fromJsonValue(json["owed"], out.owed);
  if (json.contains("sent")) fromJsonValue(json["sent"], out.sent);
  if (json.contains("received")) fromJsonValue(json["received"], out.received);
  if (json.contains("net")) fromJsonValue(json["net"], out.net);
}
inline bool operator==(const ::tokuly::plans::v1::Balance& a, const ::tokuly::plans::v1::Balance& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::Balance& a, const ::tokuly::plans::v1::Balance& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Birthday& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.month != 0) obj["month"] = toJsonValue(value.month);
  if (value.day != 0) obj["day"] = toJsonValue(value.day);
  if (!value.next_date.empty()) obj["nextDate"] = toJsonValue(value.next_date);
  if (value.days_left != 0) obj["daysLeft"] = toJsonValue(value.days_left);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Birthday& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("month")) fromJsonValue(json["month"], out.month);
  if (json.contains("day")) fromJsonValue(json["day"], out.day);
  if (json.contains("nextDate")) fromJsonValue(json["nextDate"], out.next_date);
  if (json.contains("daysLeft")) fromJsonValue(json["daysLeft"], out.days_left);
}
inline bool operator==(const ::tokuly::plans::v1::Birthday& a, const ::tokuly::plans::v1::Birthday& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::Birthday& a, const ::tokuly::plans::v1::Birthday& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CalendarEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.start_at.seconds != 0 || value.start_at.nanos != 0) obj["startAt"] = toJsonValue(value.start_at);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (value.label) obj["label"] = toJsonValue(*value.label);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.ref_id.empty()) obj["refId"] = toJsonValue(value.ref_id);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  if (static_cast<int32_t>(value.rsvp) != 0) obj["rsvp"] = toJsonValue(value.rsvp);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CalendarEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("startAt")) fromJsonValue(json["startAt"], out.start_at);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("refId")) fromJsonValue(json["refId"], out.ref_id);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
  if (json.contains("rsvp")) fromJsonValue(json["rsvp"], out.rsvp);
}
inline bool operator==(const ::tokuly::plans::v1::CalendarEntry& a, const ::tokuly::plans::v1::CalendarEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::CalendarEntry& a, const ::tokuly::plans::v1::CalendarEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CancelPlanRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CancelPlanRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::plans::v1::CancelPlanRequest& a, const ::tokuly::plans::v1::CancelPlanRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::CancelPlanRequest& a, const ::tokuly::plans::v1::CancelPlanRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CancelPlanResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.plan) obj["plan"] = toJsonValue(*value.plan);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CancelPlanResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("plan")) fromJsonValue(json["plan"], out.plan);
}
inline bool operator==(const ::tokuly::plans::v1::CancelPlanResponse& a, const ::tokuly::plans::v1::CancelPlanResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::CancelPlanResponse& a, const ::tokuly::plans::v1::CancelPlanResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ChecklistChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (value.item) obj["item"] = toJsonValue(*value.item);
  if (!value.removed_item_id.empty()) obj["removedItemId"] = toJsonValue(value.removed_item_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ChecklistChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("item")) fromJsonValue(json["item"], out.item);
  if (json.contains("removedItemId")) fromJsonValue(json["removedItemId"], out.removed_item_id);
}
inline bool operator==(const ::tokuly::plans::v1::ChecklistChanged& a, const ::tokuly::plans::v1::ChecklistChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ChecklistChanged& a, const ::tokuly::plans::v1::ChecklistChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ChecklistItem& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.created_by_user_id.empty()) obj["createdByUserId"] = toJsonValue(value.created_by_user_id);
  if (!value.claimed_by_user_id.empty()) obj["claimedByUserId"] = toJsonValue(value.claimed_by_user_id);
  if (value.done != 0) obj["done"] = toJsonValue(value.done);
  if (!value.done_by_user_id.empty()) obj["doneByUserId"] = toJsonValue(value.done_by_user_id);
  if (value.done_at.seconds != 0 || value.done_at.nanos != 0) obj["doneAt"] = toJsonValue(value.done_at);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ChecklistItem& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("createdByUserId")) fromJsonValue(json["createdByUserId"], out.created_by_user_id);
  if (json.contains("claimedByUserId")) fromJsonValue(json["claimedByUserId"], out.claimed_by_user_id);
  if (json.contains("done")) fromJsonValue(json["done"], out.done);
  if (json.contains("doneByUserId")) fromJsonValue(json["doneByUserId"], out.done_by_user_id);
  if (json.contains("doneAt")) fromJsonValue(json["doneAt"], out.done_at);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::plans::v1::ChecklistItem& a, const ::tokuly::plans::v1::ChecklistItem& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ChecklistItem& a, const ::tokuly::plans::v1::ChecklistItem& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ClearFreeStatusRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ClearFreeStatusRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::plans::v1::ClearFreeStatusRequest& a, const ::tokuly::plans::v1::ClearFreeStatusRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ClearFreeStatusRequest& a, const ::tokuly::plans::v1::ClearFreeStatusRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ClearFreeStatusResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ClearFreeStatusResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::plans::v1::ClearFreeStatusResponse& a, const ::tokuly::plans::v1::ClearFreeStatusResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ClearFreeStatusResponse& a, const ::tokuly::plans::v1::ClearFreeStatusResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ClosePollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ClosePollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
}
inline bool operator==(const ::tokuly::plans::v1::ClosePollRequest& a, const ::tokuly::plans::v1::ClosePollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ClosePollRequest& a, const ::tokuly::plans::v1::ClosePollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ClosePollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ClosePollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
}
inline bool operator==(const ::tokuly::plans::v1::ClosePollResponse& a, const ::tokuly::plans::v1::ClosePollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ClosePollResponse& a, const ::tokuly::plans::v1::ClosePollResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Countdown& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.owner) obj["owner"] = toJsonValue(*value.owner);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.repeats_yearly != 0) obj["repeatsYearly"] = toJsonValue(value.repeats_yearly);
  if (!value.next_date.empty()) obj["nextDate"] = toJsonValue(value.next_date);
  if (value.days_left != 0) obj["daysLeft"] = toJsonValue(value.days_left);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (static_cast<int32_t>(value.sharing) != 0) obj["sharing"] = toJsonValue(value.sharing);
  if (!value.shared_with.empty()) obj["sharedWith"] = toJsonValue(value.shared_with);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Countdown& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("repeatsYearly")) fromJsonValue(json["repeatsYearly"], out.repeats_yearly);
  if (json.contains("nextDate")) fromJsonValue(json["nextDate"], out.next_date);
  if (json.contains("daysLeft")) fromJsonValue(json["daysLeft"], out.days_left);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("sharing")) fromJsonValue(json["sharing"], out.sharing);
  if (json.contains("sharedWith")) fromJsonValue(json["sharedWith"], out.shared_with);
}
inline bool operator==(const ::tokuly::plans::v1::Countdown& a, const ::tokuly::plans::v1::Countdown& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::Countdown& a, const ::tokuly::plans::v1::Countdown& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CreateCountdownRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.repeats_yearly != 0) obj["repeatsYearly"] = toJsonValue(value.repeats_yearly);
  if (static_cast<int32_t>(value.sharing) != 0) obj["sharing"] = toJsonValue(value.sharing);
  if (!value.shared_with_ids.empty()) obj["sharedWithIds"] = toJsonValue(value.shared_with_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CreateCountdownRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("repeatsYearly")) fromJsonValue(json["repeatsYearly"], out.repeats_yearly);
  if (json.contains("sharing")) fromJsonValue(json["sharing"], out.sharing);
  if (json.contains("sharedWithIds")) fromJsonValue(json["sharedWithIds"], out.shared_with_ids);
}
inline bool operator==(const ::tokuly::plans::v1::CreateCountdownRequest& a, const ::tokuly::plans::v1::CreateCountdownRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::CreateCountdownRequest& a, const ::tokuly::plans::v1::CreateCountdownRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CreateCountdownResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.countdown) obj["countdown"] = toJsonValue(*value.countdown);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CreateCountdownResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("countdown")) fromJsonValue(json["countdown"], out.countdown);
}
inline bool operator==(const ::tokuly::plans::v1::CreateCountdownResponse& a, const ::tokuly::plans::v1::CreateCountdownResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::CreateCountdownResponse& a, const ::tokuly::plans::v1::CreateCountdownResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CreatePlanRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.time) obj["time"] = toJsonValue(*value.time);
  if (value.place) obj["place"] = toJsonValue(*value.place);
  if (!value.invitee_ids.empty()) obj["inviteeIds"] = toJsonValue(value.invitee_ids);
  if (value.guests_can_invite != 0) obj["guestsCanInvite"] = toJsonValue(value.guests_can_invite);
  if (value.capacity != 0) obj["capacity"] = toJsonValue(value.capacity);
  if (value.remind_day_before) obj["remindDayBefore"] = toJsonValue(*value.remind_day_before);
  if (value.remind_minutes_before) obj["remindMinutesBefore"] = toJsonValue(*value.remind_minutes_before);
  if (!value.currency.empty()) obj["currency"] = toJsonValue(value.currency);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CreatePlanRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("time")) fromJsonValue(json["time"], out.time);
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
  if (json.contains("inviteeIds")) fromJsonValue(json["inviteeIds"], out.invitee_ids);
  if (json.contains("guestsCanInvite")) fromJsonValue(json["guestsCanInvite"], out.guests_can_invite);
  if (json.contains("capacity")) fromJsonValue(json["capacity"], out.capacity);
  if (json.contains("remindDayBefore")) fromJsonValue(json["remindDayBefore"], out.remind_day_before);
  if (json.contains("remindMinutesBefore")) fromJsonValue(json["remindMinutesBefore"], out.remind_minutes_before);
  if (json.contains("currency")) fromJsonValue(json["currency"], out.currency);
}
inline bool operator==(const ::tokuly::plans::v1::CreatePlanRequest& a, const ::tokuly::plans::v1::CreatePlanRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::CreatePlanRequest& a, const ::tokuly::plans::v1::CreatePlanRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CreatePlanResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.plan) obj["plan"] = toJsonValue(*value.plan);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CreatePlanResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("plan")) fromJsonValue(json["plan"], out.plan);
}
inline bool operator==(const ::tokuly::plans::v1::CreatePlanResponse& a, const ::tokuly::plans::v1::CreatePlanResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::CreatePlanResponse& a, const ::tokuly::plans::v1::CreatePlanResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CreatePollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.slots.empty()) obj["slots"] = toJsonValue(value.slots);
  if (!value.invitee_ids.empty()) obj["inviteeIds"] = toJsonValue(value.invitee_ids);
  if (value.open_to_friends != 0) obj["openToFriends"] = toJsonValue(value.open_to_friends);
  if (value.deadline.seconds != 0 || value.deadline.nanos != 0) obj["deadline"] = toJsonValue(value.deadline);
  if (!value.time_zone.empty()) obj["timeZone"] = toJsonValue(value.time_zone);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CreatePollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("slots")) fromJsonValue(json["slots"], out.slots);
  if (json.contains("inviteeIds")) fromJsonValue(json["inviteeIds"], out.invitee_ids);
  if (json.contains("openToFriends")) fromJsonValue(json["openToFriends"], out.open_to_friends);
  if (json.contains("deadline")) fromJsonValue(json["deadline"], out.deadline);
  if (json.contains("timeZone")) fromJsonValue(json["timeZone"], out.time_zone);
}
inline bool operator==(const ::tokuly::plans::v1::CreatePollRequest& a, const ::tokuly::plans::v1::CreatePollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::CreatePollRequest& a, const ::tokuly::plans::v1::CreatePollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CreatePollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CreatePollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
}
inline bool operator==(const ::tokuly::plans::v1::CreatePollResponse& a, const ::tokuly::plans::v1::CreatePollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::CreatePollResponse& a, const ::tokuly::plans::v1::CreatePollResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::CurrencySplit& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.currency.empty()) obj["currency"] = toJsonValue(value.currency);
  if (value.total != 0) obj["total"] = toJsonValue(value.total);
  if (!value.balances.empty()) obj["balances"] = toJsonValue(value.balances);
  if (!value.transfers.empty()) obj["transfers"] = toJsonValue(value.transfers);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::CurrencySplit& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("currency")) fromJsonValue(json["currency"], out.currency);
  if (json.contains("total")) fromJsonValue(json["total"], out.total);
  if (json.contains("balances")) fromJsonValue(json["balances"], out.balances);
  if (json.contains("transfers")) fromJsonValue(json["transfers"], out.transfers);
}
inline bool operator==(const ::tokuly::plans::v1::CurrencySplit& a, const ::tokuly::plans::v1::CurrencySplit& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::CurrencySplit& a, const ::tokuly::plans::v1::CurrencySplit& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::DeleteCountdownRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.countdown_id.empty()) obj["countdownId"] = toJsonValue(value.countdown_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::DeleteCountdownRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("countdownId")) fromJsonValue(json["countdownId"], out.countdown_id);
}
inline bool operator==(const ::tokuly::plans::v1::DeleteCountdownRequest& a, const ::tokuly::plans::v1::DeleteCountdownRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::DeleteCountdownRequest& a, const ::tokuly::plans::v1::DeleteCountdownRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::DeleteCountdownResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::DeleteCountdownResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::plans::v1::DeleteCountdownResponse& a, const ::tokuly::plans::v1::DeleteCountdownResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::DeleteCountdownResponse& a, const ::tokuly::plans::v1::DeleteCountdownResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::DeletePollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::DeletePollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
}
inline bool operator==(const ::tokuly::plans::v1::DeletePollRequest& a, const ::tokuly::plans::v1::DeletePollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::DeletePollRequest& a, const ::tokuly::plans::v1::DeletePollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::DeletePollResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::DeletePollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::plans::v1::DeletePollResponse& a, const ::tokuly::plans::v1::DeletePollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::DeletePollResponse& a, const ::tokuly::plans::v1::DeletePollResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::EndAnniversaryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.anniversary_id.empty()) obj["anniversaryId"] = toJsonValue(value.anniversary_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::EndAnniversaryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("anniversaryId")) fromJsonValue(json["anniversaryId"], out.anniversary_id);
}
inline bool operator==(const ::tokuly::plans::v1::EndAnniversaryRequest& a, const ::tokuly::plans::v1::EndAnniversaryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::EndAnniversaryRequest& a, const ::tokuly::plans::v1::EndAnniversaryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::EndAnniversaryResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::EndAnniversaryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::plans::v1::EndAnniversaryResponse& a, const ::tokuly::plans::v1::EndAnniversaryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::EndAnniversaryResponse& a, const ::tokuly::plans::v1::EndAnniversaryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Expense& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (value.amount != 0) obj["amount"] = toJsonValue(value.amount);
  if (!value.currency.empty()) obj["currency"] = toJsonValue(value.currency);
  if (!value.paid_by_user_id.empty()) obj["paidByUserId"] = toJsonValue(value.paid_by_user_id);
  if (static_cast<int32_t>(value.method) != 0) obj["method"] = toJsonValue(value.method);
  if (!value.shares.empty()) obj["shares"] = toJsonValue(value.shares);
  if (!value.created_by_user_id.empty()) obj["createdByUserId"] = toJsonValue(value.created_by_user_id);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Expense& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("amount")) fromJsonValue(json["amount"], out.amount);
  if (json.contains("currency")) fromJsonValue(json["currency"], out.currency);
  if (json.contains("paidByUserId")) fromJsonValue(json["paidByUserId"], out.paid_by_user_id);
  if (json.contains("method")) fromJsonValue(json["method"], out.method);
  if (json.contains("shares")) fromJsonValue(json["shares"], out.shares);
  if (json.contains("createdByUserId")) fromJsonValue(json["createdByUserId"], out.created_by_user_id);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::plans::v1::Expense& a, const ::tokuly::plans::v1::Expense& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::Expense& a, const ::tokuly::plans::v1::Expense& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ExpenseInput& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (value.amount != 0) obj["amount"] = toJsonValue(value.amount);
  if (!value.currency.empty()) obj["currency"] = toJsonValue(value.currency);
  if (!value.paid_by_user_id.empty()) obj["paidByUserId"] = toJsonValue(value.paid_by_user_id);
  if (static_cast<int32_t>(value.method) != 0) obj["method"] = toJsonValue(value.method);
  if (!value.shares.empty()) obj["shares"] = toJsonValue(value.shares);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ExpenseInput& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("amount")) fromJsonValue(json["amount"], out.amount);
  if (json.contains("currency")) fromJsonValue(json["currency"], out.currency);
  if (json.contains("paidByUserId")) fromJsonValue(json["paidByUserId"], out.paid_by_user_id);
  if (json.contains("method")) fromJsonValue(json["method"], out.method);
  if (json.contains("shares")) fromJsonValue(json["shares"], out.shares);
}
inline bool operator==(const ::tokuly::plans::v1::ExpenseInput& a, const ::tokuly::plans::v1::ExpenseInput& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ExpenseInput& a, const ::tokuly::plans::v1::ExpenseInput& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ExpenseShare& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.amount != 0) obj["amount"] = toJsonValue(value.amount);
  if (value.weight != 0) obj["weight"] = toJsonValue(value.weight);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ExpenseShare& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("amount")) fromJsonValue(json["amount"], out.amount);
  if (json.contains("weight")) fromJsonValue(json["weight"], out.weight);
}
inline bool operator==(const ::tokuly::plans::v1::ExpenseShare& a, const ::tokuly::plans::v1::ExpenseShare& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ExpenseShare& a, const ::tokuly::plans::v1::ExpenseShare& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ExpensesChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (value.expense) obj["expense"] = toJsonValue(*value.expense);
  if (!value.removed_expense_id.empty()) obj["removedExpenseId"] = toJsonValue(value.removed_expense_id);
  if (value.settlements_changed != 0) obj["settlementsChanged"] = toJsonValue(value.settlements_changed);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ExpensesChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("expense")) fromJsonValue(json["expense"], out.expense);
  if (json.contains("removedExpenseId")) fromJsonValue(json["removedExpenseId"], out.removed_expense_id);
  if (json.contains("settlementsChanged")) fromJsonValue(json["settlementsChanged"], out.settlements_changed);
}
inline bool operator==(const ::tokuly::plans::v1::ExpensesChanged& a, const ::tokuly::plans::v1::ExpensesChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ExpensesChanged& a, const ::tokuly::plans::v1::ExpensesChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::FinalizePollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  if (!value.slot_id.empty()) obj["slotId"] = toJsonValue(value.slot_id);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.place) obj["place"] = toJsonValue(*value.place);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::FinalizePollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
  if (json.contains("slotId")) fromJsonValue(json["slotId"], out.slot_id);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
}
inline bool operator==(const ::tokuly::plans::v1::FinalizePollRequest& a, const ::tokuly::plans::v1::FinalizePollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::FinalizePollRequest& a, const ::tokuly::plans::v1::FinalizePollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::FinalizePollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  if (value.plan) obj["plan"] = toJsonValue(*value.plan);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::FinalizePollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
  if (json.contains("plan")) fromJsonValue(json["plan"], out.plan);
}
inline bool operator==(const ::tokuly::plans::v1::FinalizePollResponse& a, const ::tokuly::plans::v1::FinalizePollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::FinalizePollResponse& a, const ::tokuly::plans::v1::FinalizePollResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::FreeAnswer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.message.empty()) obj["message"] = toJsonValue(value.message);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::FreeAnswer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::plans::v1::FreeAnswer& a, const ::tokuly::plans::v1::FreeAnswer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::FreeAnswer& a, const ::tokuly::plans::v1::FreeAnswer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::FreeStatus& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (static_cast<int32_t>(value.window) != 0) obj["window"] = toJsonValue(value.window);
  if (value.starts_at.seconds != 0 || value.starts_at.nanos != 0) obj["startsAt"] = toJsonValue(value.starts_at);
  if (value.ends_at.seconds != 0 || value.ends_at.nanos != 0) obj["endsAt"] = toJsonValue(value.ends_at);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  if (value.area) obj["area"] = toJsonValue(*value.area);
  if (!value.area_name.empty()) obj["areaName"] = toJsonValue(value.area_name);
  if (value.free_now != 0) obj["freeNow"] = toJsonValue(value.free_now);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.answered_by_me != 0) obj["answeredByMe"] = toJsonValue(value.answered_by_me);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (!value.chosen.empty()) obj["chosen"] = toJsonValue(value.chosen);
  if (value.answer_count != 0) obj["answerCount"] = toJsonValue(value.answer_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::FreeStatus& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("window")) fromJsonValue(json["window"], out.window);
  if (json.contains("startsAt")) fromJsonValue(json["startsAt"], out.starts_at);
  if (json.contains("endsAt")) fromJsonValue(json["endsAt"], out.ends_at);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("area")) fromJsonValue(json["area"], out.area);
  if (json.contains("areaName")) fromJsonValue(json["areaName"], out.area_name);
  if (json.contains("freeNow")) fromJsonValue(json["freeNow"], out.free_now);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("answeredByMe")) fromJsonValue(json["answeredByMe"], out.answered_by_me);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("chosen")) fromJsonValue(json["chosen"], out.chosen);
  if (json.contains("answerCount")) fromJsonValue(json["answerCount"], out.answer_count);
}
inline bool operator==(const ::tokuly::plans::v1::FreeStatus& a, const ::tokuly::plans::v1::FreeStatus& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::FreeStatus& a, const ::tokuly::plans::v1::FreeStatus& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::FreeStatusChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.status) obj["status"] = toJsonValue(*value.status);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::FreeStatusChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
}
inline bool operator==(const ::tokuly::plans::v1::FreeStatusChanged& a, const ::tokuly::plans::v1::FreeStatusChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::FreeStatusChanged& a, const ::tokuly::plans::v1::FreeStatusChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetCalendarRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.month.empty()) obj["month"] = toJsonValue(value.month);
  if (!value.time_zone.empty()) obj["timeZone"] = toJsonValue(value.time_zone);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetCalendarRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("month")) fromJsonValue(json["month"], out.month);
  if (json.contains("timeZone")) fromJsonValue(json["timeZone"], out.time_zone);
}
inline bool operator==(const ::tokuly::plans::v1::GetCalendarRequest& a, const ::tokuly::plans::v1::GetCalendarRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::GetCalendarRequest& a, const ::tokuly::plans::v1::GetCalendarRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetCalendarResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetCalendarResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
}
inline bool operator==(const ::tokuly::plans::v1::GetCalendarResponse& a, const ::tokuly::plans::v1::GetCalendarResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::GetCalendarResponse& a, const ::tokuly::plans::v1::GetCalendarResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetCountdownRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.countdown_id.empty()) obj["countdownId"] = toJsonValue(value.countdown_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetCountdownRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("countdownId")) fromJsonValue(json["countdownId"], out.countdown_id);
}
inline bool operator==(const ::tokuly::plans::v1::GetCountdownRequest& a, const ::tokuly::plans::v1::GetCountdownRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::GetCountdownRequest& a, const ::tokuly::plans::v1::GetCountdownRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetCountdownResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.countdown) obj["countdown"] = toJsonValue(*value.countdown);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetCountdownResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("countdown")) fromJsonValue(json["countdown"], out.countdown);
}
inline bool operator==(const ::tokuly::plans::v1::GetCountdownResponse& a, const ::tokuly::plans::v1::GetCountdownResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::GetCountdownResponse& a, const ::tokuly::plans::v1::GetCountdownResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetFreeStatusRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetFreeStatusRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::plans::v1::GetFreeStatusRequest& a, const ::tokuly::plans::v1::GetFreeStatusRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::GetFreeStatusRequest& a, const ::tokuly::plans::v1::GetFreeStatusRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetFreeStatusResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.status) obj["status"] = toJsonValue(*value.status);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetFreeStatusResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
}
inline bool operator==(const ::tokuly::plans::v1::GetFreeStatusResponse& a, const ::tokuly::plans::v1::GetFreeStatusResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::GetFreeStatusResponse& a, const ::tokuly::plans::v1::GetFreeStatusResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetPlanRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetPlanRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
}
inline bool operator==(const ::tokuly::plans::v1::GetPlanRequest& a, const ::tokuly::plans::v1::GetPlanRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::GetPlanRequest& a, const ::tokuly::plans::v1::GetPlanRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetPlanResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.plan) obj["plan"] = toJsonValue(*value.plan);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetPlanResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("plan")) fromJsonValue(json["plan"], out.plan);
}
inline bool operator==(const ::tokuly::plans::v1::GetPlanResponse& a, const ::tokuly::plans::v1::GetPlanResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::GetPlanResponse& a, const ::tokuly::plans::v1::GetPlanResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetPlansSettingsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetPlansSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::plans::v1::GetPlansSettingsRequest& a, const ::tokuly::plans::v1::GetPlansSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::GetPlansSettingsRequest& a, const ::tokuly::plans::v1::GetPlansSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetPlansSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetPlansSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::plans::v1::GetPlansSettingsResponse& a, const ::tokuly::plans::v1::GetPlansSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::GetPlansSettingsResponse& a, const ::tokuly::plans::v1::GetPlansSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetPollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetPollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
}
inline bool operator==(const ::tokuly::plans::v1::GetPollRequest& a, const ::tokuly::plans::v1::GetPollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::GetPollRequest& a, const ::tokuly::plans::v1::GetPollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetPollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetPollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
}
inline bool operator==(const ::tokuly::plans::v1::GetPollResponse& a, const ::tokuly::plans::v1::GetPollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::GetPollResponse& a, const ::tokuly::plans::v1::GetPollResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetSplitRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetSplitRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
}
inline bool operator==(const ::tokuly::plans::v1::GetSplitRequest& a, const ::tokuly::plans::v1::GetSplitRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::GetSplitRequest& a, const ::tokuly::plans::v1::GetSplitRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::GetSplitResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.splits.empty()) obj["splits"] = toJsonValue(value.splits);
  if (!value.settlements.empty()) obj["settlements"] = toJsonValue(value.settlements);
  if (!value.removed_settlements.empty()) obj["removedSettlements"] = toJsonValue(value.removed_settlements);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::GetSplitResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("splits")) fromJsonValue(json["splits"], out.splits);
  if (json.contains("settlements")) fromJsonValue(json["settlements"], out.settlements);
  if (json.contains("removedSettlements")) fromJsonValue(json["removedSettlements"], out.removed_settlements);
}
inline bool operator==(const ::tokuly::plans::v1::GetSplitResponse& a, const ::tokuly::plans::v1::GetSplitResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::GetSplitResponse& a, const ::tokuly::plans::v1::GetSplitResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::InviteCoupleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::InviteCoupleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
}
inline bool operator==(const ::tokuly::plans::v1::InviteCoupleRequest& a, const ::tokuly::plans::v1::InviteCoupleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::InviteCoupleRequest& a, const ::tokuly::plans::v1::InviteCoupleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::InviteCoupleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.anniversary) obj["anniversary"] = toJsonValue(*value.anniversary);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::InviteCoupleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("anniversary")) fromJsonValue(json["anniversary"], out.anniversary);
}
inline bool operator==(const ::tokuly::plans::v1::InviteCoupleResponse& a, const ::tokuly::plans::v1::InviteCoupleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::InviteCoupleResponse& a, const ::tokuly::plans::v1::InviteCoupleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::InviteToPlanRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::InviteToPlanRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::plans::v1::InviteToPlanRequest& a, const ::tokuly::plans::v1::InviteToPlanRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::InviteToPlanRequest& a, const ::tokuly::plans::v1::InviteToPlanRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::InviteToPlanResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.plan) obj["plan"] = toJsonValue(*value.plan);
  if (value.invited_count != 0) obj["invitedCount"] = toJsonValue(value.invited_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::InviteToPlanResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("plan")) fromJsonValue(json["plan"], out.plan);
  if (json.contains("invitedCount")) fromJsonValue(json["invitedCount"], out.invited_count);
}
inline bool operator==(const ::tokuly::plans::v1::InviteToPlanResponse& a, const ::tokuly::plans::v1::InviteToPlanResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::InviteToPlanResponse& a, const ::tokuly::plans::v1::InviteToPlanResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::InviteToPollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::InviteToPollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::plans::v1::InviteToPollRequest& a, const ::tokuly::plans::v1::InviteToPollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::InviteToPollRequest& a, const ::tokuly::plans::v1::InviteToPollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::InviteToPollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  if (value.invited_count != 0) obj["invitedCount"] = toJsonValue(value.invited_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::InviteToPollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
  if (json.contains("invitedCount")) fromJsonValue(json["invitedCount"], out.invited_count);
}
inline bool operator==(const ::tokuly::plans::v1::InviteToPollResponse& a, const ::tokuly::plans::v1::InviteToPollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::InviteToPollResponse& a, const ::tokuly::plans::v1::InviteToPollResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::LeavePlanRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::LeavePlanRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
}
inline bool operator==(const ::tokuly::plans::v1::LeavePlanRequest& a, const ::tokuly::plans::v1::LeavePlanRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::LeavePlanRequest& a, const ::tokuly::plans::v1::LeavePlanRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::LeavePlanResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::LeavePlanResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::plans::v1::LeavePlanResponse& a, const ::tokuly::plans::v1::LeavePlanResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::LeavePlanResponse& a, const ::tokuly::plans::v1::LeavePlanResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::LeavePollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::LeavePollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
}
inline bool operator==(const ::tokuly::plans::v1::LeavePollRequest& a, const ::tokuly::plans::v1::LeavePollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::LeavePollRequest& a, const ::tokuly::plans::v1::LeavePollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::LeavePollResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::LeavePollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::plans::v1::LeavePollResponse& a, const ::tokuly::plans::v1::LeavePollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::LeavePollResponse& a, const ::tokuly::plans::v1::LeavePollResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListAnniversariesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListAnniversariesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::plans::v1::ListAnniversariesRequest& a, const ::tokuly::plans::v1::ListAnniversariesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListAnniversariesRequest& a, const ::tokuly::plans::v1::ListAnniversariesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListAnniversariesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.anniversaries.empty()) obj["anniversaries"] = toJsonValue(value.anniversaries);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListAnniversariesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("anniversaries")) fromJsonValue(json["anniversaries"], out.anniversaries);
}
inline bool operator==(const ::tokuly::plans::v1::ListAnniversariesResponse& a, const ::tokuly::plans::v1::ListAnniversariesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListAnniversariesResponse& a, const ::tokuly::plans::v1::ListAnniversariesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListBirthdaysRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListBirthdaysRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::plans::v1::ListBirthdaysRequest& a, const ::tokuly::plans::v1::ListBirthdaysRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListBirthdaysRequest& a, const ::tokuly::plans::v1::ListBirthdaysRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListBirthdaysResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.birthdays.empty()) obj["birthdays"] = toJsonValue(value.birthdays);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListBirthdaysResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("birthdays")) fromJsonValue(json["birthdays"], out.birthdays);
}
inline bool operator==(const ::tokuly::plans::v1::ListBirthdaysResponse& a, const ::tokuly::plans::v1::ListBirthdaysResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListBirthdaysResponse& a, const ::tokuly::plans::v1::ListBirthdaysResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListCountdownsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListCountdownsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::plans::v1::ListCountdownsRequest& a, const ::tokuly::plans::v1::ListCountdownsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListCountdownsRequest& a, const ::tokuly::plans::v1::ListCountdownsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListCountdownsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.countdowns.empty()) obj["countdowns"] = toJsonValue(value.countdowns);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListCountdownsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("countdowns")) fromJsonValue(json["countdowns"], out.countdowns);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::plans::v1::ListCountdownsResponse& a, const ::tokuly::plans::v1::ListCountdownsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListCountdownsResponse& a, const ::tokuly::plans::v1::ListCountdownsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListExpensesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListExpensesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::plans::v1::ListExpensesRequest& a, const ::tokuly::plans::v1::ListExpensesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListExpensesRequest& a, const ::tokuly::plans::v1::ListExpensesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListExpensesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.expenses.empty()) obj["expenses"] = toJsonValue(value.expenses);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListExpensesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("expenses")) fromJsonValue(json["expenses"], out.expenses);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::plans::v1::ListExpensesResponse& a, const ::tokuly::plans::v1::ListExpensesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListExpensesResponse& a, const ::tokuly::plans::v1::ListExpensesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListFreeAlertsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListFreeAlertsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::plans::v1::ListFreeAlertsRequest& a, const ::tokuly::plans::v1::ListFreeAlertsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListFreeAlertsRequest& a, const ::tokuly::plans::v1::ListFreeAlertsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListFreeAlertsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.users.empty()) obj["users"] = toJsonValue(value.users);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListFreeAlertsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("users")) fromJsonValue(json["users"], out.users);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::plans::v1::ListFreeAlertsResponse& a, const ::tokuly::plans::v1::ListFreeAlertsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListFreeAlertsResponse& a, const ::tokuly::plans::v1::ListFreeAlertsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListFreeAnswersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListFreeAnswersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::plans::v1::ListFreeAnswersRequest& a, const ::tokuly::plans::v1::ListFreeAnswersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListFreeAnswersRequest& a, const ::tokuly::plans::v1::ListFreeAnswersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListFreeAnswersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.answers.empty()) obj["answers"] = toJsonValue(value.answers);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListFreeAnswersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("answers")) fromJsonValue(json["answers"], out.answers);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::plans::v1::ListFreeAnswersResponse& a, const ::tokuly::plans::v1::ListFreeAnswersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListFreeAnswersResponse& a, const ::tokuly::plans::v1::ListFreeAnswersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListFreeFriendsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListFreeFriendsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::plans::v1::ListFreeFriendsRequest& a, const ::tokuly::plans::v1::ListFreeFriendsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListFreeFriendsRequest& a, const ::tokuly::plans::v1::ListFreeFriendsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListFreeFriendsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.statuses.empty()) obj["statuses"] = toJsonValue(value.statuses);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.mine) obj["mine"] = toJsonValue(*value.mine);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListFreeFriendsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("statuses")) fromJsonValue(json["statuses"], out.statuses);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("mine")) fromJsonValue(json["mine"], out.mine);
}
inline bool operator==(const ::tokuly::plans::v1::ListFreeFriendsResponse& a, const ::tokuly::plans::v1::ListFreeFriendsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListFreeFriendsResponse& a, const ::tokuly::plans::v1::ListFreeFriendsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListPlansRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.filter) != 0) obj["filter"] = toJsonValue(value.filter);
  if (value.include_declined != 0) obj["includeDeclined"] = toJsonValue(value.include_declined);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListPlansRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("filter")) fromJsonValue(json["filter"], out.filter);
  if (json.contains("includeDeclined")) fromJsonValue(json["includeDeclined"], out.include_declined);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::plans::v1::ListPlansRequest& a, const ::tokuly::plans::v1::ListPlansRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListPlansRequest& a, const ::tokuly::plans::v1::ListPlansRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListPlansResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plans.empty()) obj["plans"] = toJsonValue(value.plans);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListPlansResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("plans")) fromJsonValue(json["plans"], out.plans);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::plans::v1::ListPlansResponse& a, const ::tokuly::plans::v1::ListPlansResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListPlansResponse& a, const ::tokuly::plans::v1::ListPlansResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListPollsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListPollsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::plans::v1::ListPollsRequest& a, const ::tokuly::plans::v1::ListPollsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListPollsRequest& a, const ::tokuly::plans::v1::ListPollsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ListPollsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.polls.empty()) obj["polls"] = toJsonValue(value.polls);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ListPollsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("polls")) fromJsonValue(json["polls"], out.polls);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::plans::v1::ListPollsResponse& a, const ::tokuly::plans::v1::ListPollsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ListPollsResponse& a, const ::tokuly::plans::v1::ListPollsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Milestone& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (value.number != 0) obj["number"] = toJsonValue(value.number);
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.days_left != 0) obj["daysLeft"] = toJsonValue(value.days_left);
  if (value.label) obj["label"] = toJsonValue(*value.label);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Milestone& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("number")) fromJsonValue(json["number"], out.number);
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("daysLeft")) fromJsonValue(json["daysLeft"], out.days_left);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
}
inline bool operator==(const ::tokuly::plans::v1::Milestone& a, const ::tokuly::plans::v1::Milestone& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::Milestone& a, const ::tokuly::plans::v1::Milestone& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Plan& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.time) obj["time"] = toJsonValue(*value.time);
  if (value.place) obj["place"] = toJsonValue(*value.place);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (!value.host_user_id.empty()) obj["hostUserId"] = toJsonValue(value.host_user_id);
  if (value.guests_can_invite != 0) obj["guestsCanInvite"] = toJsonValue(value.guests_can_invite);
  if (value.capacity != 0) obj["capacity"] = toJsonValue(value.capacity);
  if (value.remind_day_before != 0) obj["remindDayBefore"] = toJsonValue(value.remind_day_before);
  if (value.remind_minutes_before != 0) obj["remindMinutesBefore"] = toJsonValue(value.remind_minutes_before);
  if (!value.currency.empty()) obj["currency"] = toJsonValue(value.currency);
  if (value.counts) obj["counts"] = toJsonValue(*value.counts);
  if (!value.participants.empty()) obj["participants"] = toJsonValue(value.participants);
  if (static_cast<int32_t>(value.my_role) != 0) obj["myRole"] = toJsonValue(value.my_role);
  if (static_cast<int32_t>(value.my_rsvp) != 0) obj["myRsvp"] = toJsonValue(value.my_rsvp);
  if (!value.checklist.empty()) obj["checklist"] = toJsonValue(value.checklist);
  if (value.checklist_count != 0) obj["checklistCount"] = toJsonValue(value.checklist_count);
  if (value.checklist_done_count != 0) obj["checklistDoneCount"] = toJsonValue(value.checklist_done_count);
  if (value.expense_count != 0) obj["expenseCount"] = toJsonValue(value.expense_count);
  if (value.comment_count != 0) obj["commentCount"] = toJsonValue(value.comment_count);
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  if (!value.cancel_reason.empty()) obj["cancelReason"] = toJsonValue(value.cancel_reason);
  if (value.cancelled_at.seconds != 0 || value.cancelled_at.nanos != 0) obj["cancelledAt"] = toJsonValue(value.cancelled_at);
  if (value.over != 0) obj["over"] = toJsonValue(value.over);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Plan& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("time")) fromJsonValue(json["time"], out.time);
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("hostUserId")) fromJsonValue(json["hostUserId"], out.host_user_id);
  if (json.contains("guestsCanInvite")) fromJsonValue(json["guestsCanInvite"], out.guests_can_invite);
  if (json.contains("capacity")) fromJsonValue(json["capacity"], out.capacity);
  if (json.contains("remindDayBefore")) fromJsonValue(json["remindDayBefore"], out.remind_day_before);
  if (json.contains("remindMinutesBefore")) fromJsonValue(json["remindMinutesBefore"], out.remind_minutes_before);
  if (json.contains("currency")) fromJsonValue(json["currency"], out.currency);
  if (json.contains("counts")) fromJsonValue(json["counts"], out.counts);
  if (json.contains("participants")) fromJsonValue(json["participants"], out.participants);
  if (json.contains("myRole")) fromJsonValue(json["myRole"], out.my_role);
  if (json.contains("myRsvp")) fromJsonValue(json["myRsvp"], out.my_rsvp);
  if (json.contains("checklist")) fromJsonValue(json["checklist"], out.checklist);
  if (json.contains("checklistCount")) fromJsonValue(json["checklistCount"], out.checklist_count);
  if (json.contains("checklistDoneCount")) fromJsonValue(json["checklistDoneCount"], out.checklist_done_count);
  if (json.contains("expenseCount")) fromJsonValue(json["expenseCount"], out.expense_count);
  if (json.contains("commentCount")) fromJsonValue(json["commentCount"], out.comment_count);
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
  if (json.contains("cancelReason")) fromJsonValue(json["cancelReason"], out.cancel_reason);
  if (json.contains("cancelledAt")) fromJsonValue(json["cancelledAt"], out.cancelled_at);
  if (json.contains("over")) fromJsonValue(json["over"], out.over);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::plans::v1::Plan& a, const ::tokuly::plans::v1::Plan& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::Plan& a, const ::tokuly::plans::v1::Plan& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlanChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (static_cast<int32_t>(value.change) != 0) obj["change"] = toJsonValue(value.change);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("change")) fromJsonValue(json["change"], out.change);
}
inline bool operator==(const ::tokuly::plans::v1::PlanChanged& a, const ::tokuly::plans::v1::PlanChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::PlanChanged& a, const ::tokuly::plans::v1::PlanChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlanCounts& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.going != 0) obj["going"] = toJsonValue(value.going);
  if (value.maybe != 0) obj["maybe"] = toJsonValue(value.maybe);
  if (value.declined != 0) obj["declined"] = toJsonValue(value.declined);
  if (value.invited != 0) obj["invited"] = toJsonValue(value.invited);
  if (value.waitlisted != 0) obj["waitlisted"] = toJsonValue(value.waitlisted);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanCounts& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("going")) fromJsonValue(json["going"], out.going);
  if (json.contains("maybe")) fromJsonValue(json["maybe"], out.maybe);
  if (json.contains("declined")) fromJsonValue(json["declined"], out.declined);
  if (json.contains("invited")) fromJsonValue(json["invited"], out.invited);
  if (json.contains("waitlisted")) fromJsonValue(json["waitlisted"], out.waitlisted);
}
inline bool operator==(const ::tokuly::plans::v1::PlanCounts& a, const ::tokuly::plans::v1::PlanCounts& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::PlanCounts& a, const ::tokuly::plans::v1::PlanCounts& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlanParticipant& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  if (static_cast<int32_t>(value.rsvp) != 0) obj["rsvp"] = toJsonValue(value.rsvp);
  if (!value.comment.empty()) obj["comment"] = toJsonValue(value.comment);
  if (value.responded_at.seconds != 0 || value.responded_at.nanos != 0) obj["respondedAt"] = toJsonValue(value.responded_at);
  if (!value.invited_by_user_id.empty()) obj["invitedByUserId"] = toJsonValue(value.invited_by_user_id);
  if (value.waitlist_position != 0) obj["waitlistPosition"] = toJsonValue(value.waitlist_position);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanParticipant& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
  if (json.contains("rsvp")) fromJsonValue(json["rsvp"], out.rsvp);
  if (json.contains("comment")) fromJsonValue(json["comment"], out.comment);
  if (json.contains("respondedAt")) fromJsonValue(json["respondedAt"], out.responded_at);
  if (json.contains("invitedByUserId")) fromJsonValue(json["invitedByUserId"], out.invited_by_user_id);
  if (json.contains("waitlistPosition")) fromJsonValue(json["waitlistPosition"], out.waitlist_position);
}
inline bool operator==(const ::tokuly::plans::v1::PlanParticipant& a, const ::tokuly::plans::v1::PlanParticipant& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::PlanParticipant& a, const ::tokuly::plans::v1::PlanParticipant& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlanPlace& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.location) obj["location"] = toJsonValue(*value.location);
  if (!value.place_id.empty()) obj["placeId"] = toJsonValue(value.place_id);
  if (!value.address.empty()) obj["address"] = toJsonValue(value.address);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanPlace& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
  if (json.contains("placeId")) fromJsonValue(json["placeId"], out.place_id);
  if (json.contains("address")) fromJsonValue(json["address"], out.address);
}
inline bool operator==(const ::tokuly::plans::v1::PlanPlace& a, const ::tokuly::plans::v1::PlanPlace& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::PlanPlace& a, const ::tokuly::plans::v1::PlanPlace& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlanRsvpChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (static_cast<int32_t>(value.rsvp) != 0) obj["rsvp"] = toJsonValue(value.rsvp);
  if (value.counts) obj["counts"] = toJsonValue(*value.counts);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanRsvpChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("rsvp")) fromJsonValue(json["rsvp"], out.rsvp);
  if (json.contains("counts")) fromJsonValue(json["counts"], out.counts);
}
inline bool operator==(const ::tokuly::plans::v1::PlanRsvpChanged& a, const ::tokuly::plans::v1::PlanRsvpChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::PlanRsvpChanged& a, const ::tokuly::plans::v1::PlanRsvpChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlanTime& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.time_zone.empty()) obj["timeZone"] = toJsonValue(value.time_zone);
  if (auto* alt = std::get_if<::tokuly::plans::v1::PlanTime::Oneof_start_start_at>(&value.start)) {
    obj["startAt"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::plans::v1::PlanTime::Oneof_start_start_date>(&value.start)) {
    obj["startDate"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::plans::v1::PlanTime::Oneof_end_end_at>(&value.end)) {
    obj["endAt"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::plans::v1::PlanTime::Oneof_end_end_date>(&value.end)) {
    obj["endDate"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlanTime& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("timeZone")) fromJsonValue(json["timeZone"], out.time_zone);
  if (json.contains("startAt")) {
    ::tokuly::plans::v1::PlanTime::Oneof_start_start_at alt;
    fromJsonValue(json["startAt"], alt.value);
    out.start = std::move(alt);
  }
  if (json.contains("startDate")) {
    ::tokuly::plans::v1::PlanTime::Oneof_start_start_date alt;
    fromJsonValue(json["startDate"], alt.value);
    out.start = std::move(alt);
  }
  if (json.contains("endAt")) {
    ::tokuly::plans::v1::PlanTime::Oneof_end_end_at alt;
    fromJsonValue(json["endAt"], alt.value);
    out.end = std::move(alt);
  }
  if (json.contains("endDate")) {
    ::tokuly::plans::v1::PlanTime::Oneof_end_end_date alt;
    fromJsonValue(json["endDate"], alt.value);
    out.end = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::plans::v1::PlanTime& a, const ::tokuly::plans::v1::PlanTime& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::PlanTime& a, const ::tokuly::plans::v1::PlanTime& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlansEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::plans::v1::PlansEvent::Oneof_event_free_status_changed>(&value.event)) {
    if (alt->value) obj["freeStatusChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::plans::v1::PlansEvent::Oneof_event_free_answer>(&value.event)) {
    if (alt->value) obj["freeAnswer"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::plans::v1::PlansEvent::Oneof_event_plan_changed>(&value.event)) {
    if (alt->value) obj["planChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::plans::v1::PlansEvent::Oneof_event_plan_rsvp_changed>(&value.event)) {
    if (alt->value) obj["planRsvpChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::plans::v1::PlansEvent::Oneof_event_checklist_changed>(&value.event)) {
    if (alt->value) obj["checklistChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::plans::v1::PlansEvent::Oneof_event_expenses_changed>(&value.event)) {
    if (alt->value) obj["expensesChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::plans::v1::PlansEvent::Oneof_event_poll_changed>(&value.event)) {
    if (alt->value) obj["pollChanged"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::plans::v1::PlansEvent::Oneof_event_anniversary_changed>(&value.event)) {
    if (alt->value) obj["anniversaryChanged"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlansEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("freeStatusChanged")) {
    auto tmp = std::make_unique<::tokuly::plans::v1::FreeStatusChanged>();
    fromJsonValue(json["freeStatusChanged"], *tmp);
    out.event = ::tokuly::plans::v1::PlansEvent::Oneof_event_free_status_changed{std::move(tmp)};
  }
  if (json.contains("freeAnswer")) {
    auto tmp = std::make_unique<::tokuly::plans::v1::FreeAnswer>();
    fromJsonValue(json["freeAnswer"], *tmp);
    out.event = ::tokuly::plans::v1::PlansEvent::Oneof_event_free_answer{std::move(tmp)};
  }
  if (json.contains("planChanged")) {
    auto tmp = std::make_unique<::tokuly::plans::v1::PlanChanged>();
    fromJsonValue(json["planChanged"], *tmp);
    out.event = ::tokuly::plans::v1::PlansEvent::Oneof_event_plan_changed{std::move(tmp)};
  }
  if (json.contains("planRsvpChanged")) {
    auto tmp = std::make_unique<::tokuly::plans::v1::PlanRsvpChanged>();
    fromJsonValue(json["planRsvpChanged"], *tmp);
    out.event = ::tokuly::plans::v1::PlansEvent::Oneof_event_plan_rsvp_changed{std::move(tmp)};
  }
  if (json.contains("checklistChanged")) {
    auto tmp = std::make_unique<::tokuly::plans::v1::ChecklistChanged>();
    fromJsonValue(json["checklistChanged"], *tmp);
    out.event = ::tokuly::plans::v1::PlansEvent::Oneof_event_checklist_changed{std::move(tmp)};
  }
  if (json.contains("expensesChanged")) {
    auto tmp = std::make_unique<::tokuly::plans::v1::ExpensesChanged>();
    fromJsonValue(json["expensesChanged"], *tmp);
    out.event = ::tokuly::plans::v1::PlansEvent::Oneof_event_expenses_changed{std::move(tmp)};
  }
  if (json.contains("pollChanged")) {
    auto tmp = std::make_unique<::tokuly::plans::v1::PollChanged>();
    fromJsonValue(json["pollChanged"], *tmp);
    out.event = ::tokuly::plans::v1::PlansEvent::Oneof_event_poll_changed{std::move(tmp)};
  }
  if (json.contains("anniversaryChanged")) {
    auto tmp = std::make_unique<::tokuly::plans::v1::AnniversaryChanged>();
    fromJsonValue(json["anniversaryChanged"], *tmp);
    out.event = ::tokuly::plans::v1::PlansEvent::Oneof_event_anniversary_changed{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::plans::v1::PlansEvent& a, const ::tokuly::plans::v1::PlansEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::PlansEvent& a, const ::tokuly::plans::v1::PlansEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PlansSettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.share_birthday != 0) obj["shareBirthday"] = toJsonValue(value.share_birthday);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PlansSettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shareBirthday")) fromJsonValue(json["shareBirthday"], out.share_birthday);
}
inline bool operator==(const ::tokuly::plans::v1::PlansSettings& a, const ::tokuly::plans::v1::PlansSettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::PlansSettings& a, const ::tokuly::plans::v1::PlansSettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Poll& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.short_id.empty()) obj["shortId"] = toJsonValue(value.short_id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.creator) obj["creator"] = toJsonValue(*value.creator);
  if (!value.time_zone.empty()) obj["timeZone"] = toJsonValue(value.time_zone);
  if (!value.slots.empty()) obj["slots"] = toJsonValue(value.slots);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.open_to_friends != 0) obj["openToFriends"] = toJsonValue(value.open_to_friends);
  if (value.deadline.seconds != 0 || value.deadline.nanos != 0) obj["deadline"] = toJsonValue(value.deadline);
  if (!value.participants.empty()) obj["participants"] = toJsonValue(value.participants);
  if (value.participant_count != 0) obj["participantCount"] = toJsonValue(value.participant_count);
  if (value.answered_count != 0) obj["answeredCount"] = toJsonValue(value.answered_count);
  if (!value.best_slot_id.empty()) obj["bestSlotId"] = toJsonValue(value.best_slot_id);
  if (!value.final_slot_id.empty()) obj["finalSlotId"] = toJsonValue(value.final_slot_id);
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (value.mine != 0) obj["mine"] = toJsonValue(value.mine);
  if (value.answered_by_me != 0) obj["answeredByMe"] = toJsonValue(value.answered_by_me);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Poll& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("shortId")) fromJsonValue(json["shortId"], out.short_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("creator")) fromJsonValue(json["creator"], out.creator);
  if (json.contains("timeZone")) fromJsonValue(json["timeZone"], out.time_zone);
  if (json.contains("slots")) fromJsonValue(json["slots"], out.slots);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("openToFriends")) fromJsonValue(json["openToFriends"], out.open_to_friends);
  if (json.contains("deadline")) fromJsonValue(json["deadline"], out.deadline);
  if (json.contains("participants")) fromJsonValue(json["participants"], out.participants);
  if (json.contains("participantCount")) fromJsonValue(json["participantCount"], out.participant_count);
  if (json.contains("answeredCount")) fromJsonValue(json["answeredCount"], out.answered_count);
  if (json.contains("bestSlotId")) fromJsonValue(json["bestSlotId"], out.best_slot_id);
  if (json.contains("finalSlotId")) fromJsonValue(json["finalSlotId"], out.final_slot_id);
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("mine")) fromJsonValue(json["mine"], out.mine);
  if (json.contains("answeredByMe")) fromJsonValue(json["answeredByMe"], out.answered_by_me);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::plans::v1::Poll& a, const ::tokuly::plans::v1::Poll& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::Poll& a, const ::tokuly::plans::v1::Poll& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PollChanged& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (!value.tallies.empty()) obj["tallies"] = toJsonValue(value.tallies);
  if (value.answered_count != 0) obj["answeredCount"] = toJsonValue(value.answered_count);
  if (!value.best_slot_id.empty()) obj["bestSlotId"] = toJsonValue(value.best_slot_id);
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (value.deleted != 0) obj["deleted"] = toJsonValue(value.deleted);
  if (value.details_changed != 0) obj["detailsChanged"] = toJsonValue(value.details_changed);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PollChanged& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("tallies")) fromJsonValue(json["tallies"], out.tallies);
  if (json.contains("answeredCount")) fromJsonValue(json["answeredCount"], out.answered_count);
  if (json.contains("bestSlotId")) fromJsonValue(json["bestSlotId"], out.best_slot_id);
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("deleted")) fromJsonValue(json["deleted"], out.deleted);
  if (json.contains("detailsChanged")) fromJsonValue(json["detailsChanged"], out.details_changed);
}
inline bool operator==(const ::tokuly::plans::v1::PollChanged& a, const ::tokuly::plans::v1::PollChanged& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::PollChanged& a, const ::tokuly::plans::v1::PollChanged& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PollParticipant& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.invited != 0) obj["invited"] = toJsonValue(value.invited);
  if (!value.answers.empty()) obj["answers"] = toJsonValue(value.answers);
  if (!value.comment.empty()) obj["comment"] = toJsonValue(value.comment);
  if (value.answered_at.seconds != 0 || value.answered_at.nanos != 0) obj["answeredAt"] = toJsonValue(value.answered_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PollParticipant& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("invited")) fromJsonValue(json["invited"], out.invited);
  if (json.contains("answers")) fromJsonValue(json["answers"], out.answers);
  if (json.contains("comment")) fromJsonValue(json["comment"], out.comment);
  if (json.contains("answeredAt")) fromJsonValue(json["answeredAt"], out.answered_at);
}
inline bool operator==(const ::tokuly::plans::v1::PollParticipant& a, const ::tokuly::plans::v1::PollParticipant& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::PollParticipant& a, const ::tokuly::plans::v1::PollParticipant& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PollSlot& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.end_at.seconds != 0 || value.end_at.nanos != 0) obj["endAt"] = toJsonValue(value.end_at);
  if (value.yes_count != 0) obj["yesCount"] = toJsonValue(value.yes_count);
  if (value.maybe_count != 0) obj["maybeCount"] = toJsonValue(value.maybe_count);
  if (value.no_count != 0) obj["noCount"] = toJsonValue(value.no_count);
  if (static_cast<int32_t>(value.my_answer) != 0) obj["myAnswer"] = toJsonValue(value.my_answer);
  if (auto* alt = std::get_if<::tokuly::plans::v1::PollSlot::Oneof_start_start_at>(&value.start)) {
    obj["startAt"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::plans::v1::PollSlot::Oneof_start_date>(&value.start)) {
    obj["date"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PollSlot& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("endAt")) fromJsonValue(json["endAt"], out.end_at);
  if (json.contains("yesCount")) fromJsonValue(json["yesCount"], out.yes_count);
  if (json.contains("maybeCount")) fromJsonValue(json["maybeCount"], out.maybe_count);
  if (json.contains("noCount")) fromJsonValue(json["noCount"], out.no_count);
  if (json.contains("myAnswer")) fromJsonValue(json["myAnswer"], out.my_answer);
  if (json.contains("startAt")) {
    ::tokuly::plans::v1::PollSlot::Oneof_start_start_at alt;
    fromJsonValue(json["startAt"], alt.value);
    out.start = std::move(alt);
  }
  if (json.contains("date")) {
    ::tokuly::plans::v1::PollSlot::Oneof_start_date alt;
    fromJsonValue(json["date"], alt.value);
    out.start = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::plans::v1::PollSlot& a, const ::tokuly::plans::v1::PollSlot& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::PollSlot& a, const ::tokuly::plans::v1::PollSlot& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PollSlotInput& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.end_at.seconds != 0 || value.end_at.nanos != 0) obj["endAt"] = toJsonValue(value.end_at);
  if (auto* alt = std::get_if<::tokuly::plans::v1::PollSlotInput::Oneof_start_start_at>(&value.start)) {
    obj["startAt"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::plans::v1::PollSlotInput::Oneof_start_date>(&value.start)) {
    obj["date"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PollSlotInput& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("endAt")) fromJsonValue(json["endAt"], out.end_at);
  if (json.contains("startAt")) {
    ::tokuly::plans::v1::PollSlotInput::Oneof_start_start_at alt;
    fromJsonValue(json["startAt"], alt.value);
    out.start = std::move(alt);
  }
  if (json.contains("date")) {
    ::tokuly::plans::v1::PollSlotInput::Oneof_start_date alt;
    fromJsonValue(json["date"], alt.value);
    out.start = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::plans::v1::PollSlotInput& a, const ::tokuly::plans::v1::PollSlotInput& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::PollSlotInput& a, const ::tokuly::plans::v1::PollSlotInput& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::PollSlotTally& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.slot_id.empty()) obj["slotId"] = toJsonValue(value.slot_id);
  if (value.yes_count != 0) obj["yesCount"] = toJsonValue(value.yes_count);
  if (value.maybe_count != 0) obj["maybeCount"] = toJsonValue(value.maybe_count);
  if (value.no_count != 0) obj["noCount"] = toJsonValue(value.no_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::PollSlotTally& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("slotId")) fromJsonValue(json["slotId"], out.slot_id);
  if (json.contains("yesCount")) fromJsonValue(json["yesCount"], out.yes_count);
  if (json.contains("maybeCount")) fromJsonValue(json["maybeCount"], out.maybe_count);
  if (json.contains("noCount")) fromJsonValue(json["noCount"], out.no_count);
}
inline bool operator==(const ::tokuly::plans::v1::PollSlotTally& a, const ::tokuly::plans::v1::PollSlotTally& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::PollSlotTally& a, const ::tokuly::plans::v1::PollSlotTally& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemindPollParticipantsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemindPollParticipantsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
}
inline bool operator==(const ::tokuly::plans::v1::RemindPollParticipantsRequest& a, const ::tokuly::plans::v1::RemindPollParticipantsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RemindPollParticipantsRequest& a, const ::tokuly::plans::v1::RemindPollParticipantsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemindPollParticipantsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.reminded_count != 0) obj["remindedCount"] = toJsonValue(value.reminded_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemindPollParticipantsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("remindedCount")) fromJsonValue(json["remindedCount"], out.reminded_count);
}
inline bool operator==(const ::tokuly::plans::v1::RemindPollParticipantsResponse& a, const ::tokuly::plans::v1::RemindPollParticipantsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RemindPollParticipantsResponse& a, const ::tokuly::plans::v1::RemindPollParticipantsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemoveChecklistItemRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.item_id.empty()) obj["itemId"] = toJsonValue(value.item_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemoveChecklistItemRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("itemId")) fromJsonValue(json["itemId"], out.item_id);
}
inline bool operator==(const ::tokuly::plans::v1::RemoveChecklistItemRequest& a, const ::tokuly::plans::v1::RemoveChecklistItemRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RemoveChecklistItemRequest& a, const ::tokuly::plans::v1::RemoveChecklistItemRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemoveChecklistItemResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemoveChecklistItemResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::plans::v1::RemoveChecklistItemResponse& a, const ::tokuly::plans::v1::RemoveChecklistItemResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RemoveChecklistItemResponse& a, const ::tokuly::plans::v1::RemoveChecklistItemResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemoveExpenseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.expense_id.empty()) obj["expenseId"] = toJsonValue(value.expense_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemoveExpenseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("expenseId")) fromJsonValue(json["expenseId"], out.expense_id);
}
inline bool operator==(const ::tokuly::plans::v1::RemoveExpenseRequest& a, const ::tokuly::plans::v1::RemoveExpenseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RemoveExpenseRequest& a, const ::tokuly::plans::v1::RemoveExpenseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemoveExpenseResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemoveExpenseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::plans::v1::RemoveExpenseResponse& a, const ::tokuly::plans::v1::RemoveExpenseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RemoveExpenseResponse& a, const ::tokuly::plans::v1::RemoveExpenseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemovePlanParticipantRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemovePlanParticipantRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::plans::v1::RemovePlanParticipantRequest& a, const ::tokuly::plans::v1::RemovePlanParticipantRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RemovePlanParticipantRequest& a, const ::tokuly::plans::v1::RemovePlanParticipantRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemovePlanParticipantResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.plan) obj["plan"] = toJsonValue(*value.plan);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemovePlanParticipantResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("plan")) fromJsonValue(json["plan"], out.plan);
}
inline bool operator==(const ::tokuly::plans::v1::RemovePlanParticipantResponse& a, const ::tokuly::plans::v1::RemovePlanParticipantResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RemovePlanParticipantResponse& a, const ::tokuly::plans::v1::RemovePlanParticipantResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemovePollParticipantRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemovePollParticipantRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::plans::v1::RemovePollParticipantRequest& a, const ::tokuly::plans::v1::RemovePollParticipantRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RemovePollParticipantRequest& a, const ::tokuly::plans::v1::RemovePollParticipantRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemovePollParticipantResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemovePollParticipantResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
}
inline bool operator==(const ::tokuly::plans::v1::RemovePollParticipantResponse& a, const ::tokuly::plans::v1::RemovePollParticipantResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RemovePollParticipantResponse& a, const ::tokuly::plans::v1::RemovePollParticipantResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemoveSettlementRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.settlement_id.empty()) obj["settlementId"] = toJsonValue(value.settlement_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemoveSettlementRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settlementId")) fromJsonValue(json["settlementId"], out.settlement_id);
}
inline bool operator==(const ::tokuly::plans::v1::RemoveSettlementRequest& a, const ::tokuly::plans::v1::RemoveSettlementRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RemoveSettlementRequest& a, const ::tokuly::plans::v1::RemoveSettlementRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RemoveSettlementResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RemoveSettlementResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::plans::v1::RemoveSettlementResponse& a, const ::tokuly::plans::v1::RemoveSettlementResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RemoveSettlementResponse& a, const ::tokuly::plans::v1::RemoveSettlementResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ReopenPollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ReopenPollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
}
inline bool operator==(const ::tokuly::plans::v1::ReopenPollRequest& a, const ::tokuly::plans::v1::ReopenPollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ReopenPollRequest& a, const ::tokuly::plans::v1::ReopenPollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::ReopenPollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::ReopenPollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
}
inline bool operator==(const ::tokuly::plans::v1::ReopenPollResponse& a, const ::tokuly::plans::v1::ReopenPollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::ReopenPollResponse& a, const ::tokuly::plans::v1::ReopenPollResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RespondCoupleInviteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.anniversary_id.empty()) obj["anniversaryId"] = toJsonValue(value.anniversary_id);
  if (value.accept != 0) obj["accept"] = toJsonValue(value.accept);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RespondCoupleInviteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("anniversaryId")) fromJsonValue(json["anniversaryId"], out.anniversary_id);
  if (json.contains("accept")) fromJsonValue(json["accept"], out.accept);
}
inline bool operator==(const ::tokuly::plans::v1::RespondCoupleInviteRequest& a, const ::tokuly::plans::v1::RespondCoupleInviteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RespondCoupleInviteRequest& a, const ::tokuly::plans::v1::RespondCoupleInviteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RespondCoupleInviteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.anniversary) obj["anniversary"] = toJsonValue(*value.anniversary);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RespondCoupleInviteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("anniversary")) fromJsonValue(json["anniversary"], out.anniversary);
}
inline bool operator==(const ::tokuly::plans::v1::RespondCoupleInviteResponse& a, const ::tokuly::plans::v1::RespondCoupleInviteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RespondCoupleInviteResponse& a, const ::tokuly::plans::v1::RespondCoupleInviteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RespondToPlanRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (static_cast<int32_t>(value.rsvp) != 0) obj["rsvp"] = toJsonValue(value.rsvp);
  if (!value.comment.empty()) obj["comment"] = toJsonValue(value.comment);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RespondToPlanRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("rsvp")) fromJsonValue(json["rsvp"], out.rsvp);
  if (json.contains("comment")) fromJsonValue(json["comment"], out.comment);
}
inline bool operator==(const ::tokuly::plans::v1::RespondToPlanRequest& a, const ::tokuly::plans::v1::RespondToPlanRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RespondToPlanRequest& a, const ::tokuly::plans::v1::RespondToPlanRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::RespondToPlanResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.plan) obj["plan"] = toJsonValue(*value.plan);
  if (static_cast<int32_t>(value.rsvp) != 0) obj["rsvp"] = toJsonValue(value.rsvp);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::RespondToPlanResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("plan")) fromJsonValue(json["plan"], out.plan);
  if (json.contains("rsvp")) fromJsonValue(json["rsvp"], out.rsvp);
}
inline bool operator==(const ::tokuly::plans::v1::RespondToPlanResponse& a, const ::tokuly::plans::v1::RespondToPlanResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::RespondToPlanResponse& a, const ::tokuly::plans::v1::RespondToPlanResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SetFreeAlertRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SetFreeAlertRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
}
inline bool operator==(const ::tokuly::plans::v1::SetFreeAlertRequest& a, const ::tokuly::plans::v1::SetFreeAlertRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::SetFreeAlertRequest& a, const ::tokuly::plans::v1::SetFreeAlertRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SetFreeAlertResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SetFreeAlertResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::plans::v1::SetFreeAlertResponse& a, const ::tokuly::plans::v1::SetFreeAlertResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::SetFreeAlertResponse& a, const ::tokuly::plans::v1::SetFreeAlertResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SetFreeStatusRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.window) != 0) obj["window"] = toJsonValue(value.window);
  if (value.starts_at.seconds != 0 || value.starts_at.nanos != 0) obj["startsAt"] = toJsonValue(value.starts_at);
  if (value.ends_at.seconds != 0 || value.ends_at.nanos != 0) obj["endsAt"] = toJsonValue(value.ends_at);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  if (value.area) obj["area"] = toJsonValue(*value.area);
  if (!value.area_name.empty()) obj["areaName"] = toJsonValue(value.area_name);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (!value.chosen_user_ids.empty()) obj["chosenUserIds"] = toJsonValue(value.chosen_user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SetFreeStatusRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("window")) fromJsonValue(json["window"], out.window);
  if (json.contains("startsAt")) fromJsonValue(json["startsAt"], out.starts_at);
  if (json.contains("endsAt")) fromJsonValue(json["endsAt"], out.ends_at);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("area")) fromJsonValue(json["area"], out.area);
  if (json.contains("areaName")) fromJsonValue(json["areaName"], out.area_name);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("chosenUserIds")) fromJsonValue(json["chosenUserIds"], out.chosen_user_ids);
}
inline bool operator==(const ::tokuly::plans::v1::SetFreeStatusRequest& a, const ::tokuly::plans::v1::SetFreeStatusRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::SetFreeStatusRequest& a, const ::tokuly::plans::v1::SetFreeStatusRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SetFreeStatusResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.status) obj["status"] = toJsonValue(*value.status);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SetFreeStatusResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
}
inline bool operator==(const ::tokuly::plans::v1::SetFreeStatusResponse& a, const ::tokuly::plans::v1::SetFreeStatusResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::SetFreeStatusResponse& a, const ::tokuly::plans::v1::SetFreeStatusResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SetPlanRoleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (static_cast<int32_t>(value.role) != 0) obj["role"] = toJsonValue(value.role);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SetPlanRoleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
}
inline bool operator==(const ::tokuly::plans::v1::SetPlanRoleRequest& a, const ::tokuly::plans::v1::SetPlanRoleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::SetPlanRoleRequest& a, const ::tokuly::plans::v1::SetPlanRoleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SetPlanRoleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.plan) obj["plan"] = toJsonValue(*value.plan);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SetPlanRoleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("plan")) fromJsonValue(json["plan"], out.plan);
}
inline bool operator==(const ::tokuly::plans::v1::SetPlanRoleResponse& a, const ::tokuly::plans::v1::SetPlanRoleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::SetPlanRoleResponse& a, const ::tokuly::plans::v1::SetPlanRoleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SettleTransferRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (!value.from_user_id.empty()) obj["fromUserId"] = toJsonValue(value.from_user_id);
  if (!value.to_user_id.empty()) obj["toUserId"] = toJsonValue(value.to_user_id);
  if (value.amount != 0) obj["amount"] = toJsonValue(value.amount);
  if (!value.currency.empty()) obj["currency"] = toJsonValue(value.currency);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SettleTransferRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("fromUserId")) fromJsonValue(json["fromUserId"], out.from_user_id);
  if (json.contains("toUserId")) fromJsonValue(json["toUserId"], out.to_user_id);
  if (json.contains("amount")) fromJsonValue(json["amount"], out.amount);
  if (json.contains("currency")) fromJsonValue(json["currency"], out.currency);
}
inline bool operator==(const ::tokuly::plans::v1::SettleTransferRequest& a, const ::tokuly::plans::v1::SettleTransferRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::SettleTransferRequest& a, const ::tokuly::plans::v1::SettleTransferRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SettleTransferResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settlement) obj["settlement"] = toJsonValue(*value.settlement);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SettleTransferResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settlement")) fromJsonValue(json["settlement"], out.settlement);
}
inline bool operator==(const ::tokuly::plans::v1::SettleTransferResponse& a, const ::tokuly::plans::v1::SettleTransferResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::SettleTransferResponse& a, const ::tokuly::plans::v1::SettleTransferResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Settlement& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (!value.from_user_id.empty()) obj["fromUserId"] = toJsonValue(value.from_user_id);
  if (!value.to_user_id.empty()) obj["toUserId"] = toJsonValue(value.to_user_id);
  if (value.amount != 0) obj["amount"] = toJsonValue(value.amount);
  if (!value.currency.empty()) obj["currency"] = toJsonValue(value.currency);
  if (!value.recorded_by_user_id.empty()) obj["recordedByUserId"] = toJsonValue(value.recorded_by_user_id);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.removed_at.seconds != 0 || value.removed_at.nanos != 0) obj["removedAt"] = toJsonValue(value.removed_at);
  if (!value.removed_by_user_id.empty()) obj["removedByUserId"] = toJsonValue(value.removed_by_user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Settlement& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("fromUserId")) fromJsonValue(json["fromUserId"], out.from_user_id);
  if (json.contains("toUserId")) fromJsonValue(json["toUserId"], out.to_user_id);
  if (json.contains("amount")) fromJsonValue(json["amount"], out.amount);
  if (json.contains("currency")) fromJsonValue(json["currency"], out.currency);
  if (json.contains("recordedByUserId")) fromJsonValue(json["recordedByUserId"], out.recorded_by_user_id);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("removedAt")) fromJsonValue(json["removedAt"], out.removed_at);
  if (json.contains("removedByUserId")) fromJsonValue(json["removedByUserId"], out.removed_by_user_id);
}
inline bool operator==(const ::tokuly::plans::v1::Settlement& a, const ::tokuly::plans::v1::Settlement& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::Settlement& a, const ::tokuly::plans::v1::Settlement& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::SlotAnswer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.slot_id.empty()) obj["slotId"] = toJsonValue(value.slot_id);
  if (static_cast<int32_t>(value.answer) != 0) obj["answer"] = toJsonValue(value.answer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::SlotAnswer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("slotId")) fromJsonValue(json["slotId"], out.slot_id);
  if (json.contains("answer")) fromJsonValue(json["answer"], out.answer);
}
inline bool operator==(const ::tokuly::plans::v1::SlotAnswer& a, const ::tokuly::plans::v1::SlotAnswer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::SlotAnswer& a, const ::tokuly::plans::v1::SlotAnswer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::StartFriendshipCounterRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::StartFriendshipCounterRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
}
inline bool operator==(const ::tokuly::plans::v1::StartFriendshipCounterRequest& a, const ::tokuly::plans::v1::StartFriendshipCounterRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::StartFriendshipCounterRequest& a, const ::tokuly::plans::v1::StartFriendshipCounterRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::StartFriendshipCounterResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.anniversary) obj["anniversary"] = toJsonValue(*value.anniversary);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::StartFriendshipCounterResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("anniversary")) fromJsonValue(json["anniversary"], out.anniversary);
}
inline bool operator==(const ::tokuly::plans::v1::StartFriendshipCounterResponse& a, const ::tokuly::plans::v1::StartFriendshipCounterResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::StartFriendshipCounterResponse& a, const ::tokuly::plans::v1::StartFriendshipCounterResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::Transfer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.from_user_id.empty()) obj["fromUserId"] = toJsonValue(value.from_user_id);
  if (!value.to_user_id.empty()) obj["toUserId"] = toJsonValue(value.to_user_id);
  if (value.amount != 0) obj["amount"] = toJsonValue(value.amount);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::Transfer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("fromUserId")) fromJsonValue(json["fromUserId"], out.from_user_id);
  if (json.contains("toUserId")) fromJsonValue(json["toUserId"], out.to_user_id);
  if (json.contains("amount")) fromJsonValue(json["amount"], out.amount);
}
inline bool operator==(const ::tokuly::plans::v1::Transfer& a, const ::tokuly::plans::v1::Transfer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::Transfer& a, const ::tokuly::plans::v1::Transfer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateAnniversaryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.anniversary_id.empty()) obj["anniversaryId"] = toJsonValue(value.anniversary_id);
  if (value.start_date) obj["startDate"] = toJsonValue(*value.start_date);
  if (value.count_start_day) obj["countStartDay"] = toJsonValue(*value.count_start_day);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  if (value.show_on_profile) obj["showOnProfile"] = toJsonValue(*value.show_on_profile);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateAnniversaryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("anniversaryId")) fromJsonValue(json["anniversaryId"], out.anniversary_id);
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("countStartDay")) fromJsonValue(json["countStartDay"], out.count_start_day);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("showOnProfile")) fromJsonValue(json["showOnProfile"], out.show_on_profile);
}
inline bool operator==(const ::tokuly::plans::v1::UpdateAnniversaryRequest& a, const ::tokuly::plans::v1::UpdateAnniversaryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::UpdateAnniversaryRequest& a, const ::tokuly::plans::v1::UpdateAnniversaryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateAnniversaryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.anniversary) obj["anniversary"] = toJsonValue(*value.anniversary);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateAnniversaryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("anniversary")) fromJsonValue(json["anniversary"], out.anniversary);
}
inline bool operator==(const ::tokuly::plans::v1::UpdateAnniversaryResponse& a, const ::tokuly::plans::v1::UpdateAnniversaryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::UpdateAnniversaryResponse& a, const ::tokuly::plans::v1::UpdateAnniversaryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateChecklistItemRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.item_id.empty()) obj["itemId"] = toJsonValue(value.item_id);
  if (value.text) obj["text"] = toJsonValue(*value.text);
  if (value.kind) obj["kind"] = toJsonValue(*value.kind);
  if (value.claimed) obj["claimed"] = toJsonValue(*value.claimed);
  if (value.done) obj["done"] = toJsonValue(*value.done);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateChecklistItemRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("itemId")) fromJsonValue(json["itemId"], out.item_id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("claimed")) fromJsonValue(json["claimed"], out.claimed);
  if (json.contains("done")) fromJsonValue(json["done"], out.done);
}
inline bool operator==(const ::tokuly::plans::v1::UpdateChecklistItemRequest& a, const ::tokuly::plans::v1::UpdateChecklistItemRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::UpdateChecklistItemRequest& a, const ::tokuly::plans::v1::UpdateChecklistItemRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateChecklistItemResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.item) obj["item"] = toJsonValue(*value.item);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateChecklistItemResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("item")) fromJsonValue(json["item"], out.item);
}
inline bool operator==(const ::tokuly::plans::v1::UpdateChecklistItemResponse& a, const ::tokuly::plans::v1::UpdateChecklistItemResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::UpdateChecklistItemResponse& a, const ::tokuly::plans::v1::UpdateChecklistItemResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateCountdownRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.countdown_id.empty()) obj["countdownId"] = toJsonValue(value.countdown_id);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  if (value.date) obj["date"] = toJsonValue(*value.date);
  if (value.repeats_yearly) obj["repeatsYearly"] = toJsonValue(*value.repeats_yearly);
  if (static_cast<int32_t>(value.sharing) != 0) obj["sharing"] = toJsonValue(value.sharing);
  if (!value.shared_with_ids.empty()) obj["sharedWithIds"] = toJsonValue(value.shared_with_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateCountdownRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("countdownId")) fromJsonValue(json["countdownId"], out.countdown_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("repeatsYearly")) fromJsonValue(json["repeatsYearly"], out.repeats_yearly);
  if (json.contains("sharing")) fromJsonValue(json["sharing"], out.sharing);
  if (json.contains("sharedWithIds")) fromJsonValue(json["sharedWithIds"], out.shared_with_ids);
}
inline bool operator==(const ::tokuly::plans::v1::UpdateCountdownRequest& a, const ::tokuly::plans::v1::UpdateCountdownRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::UpdateCountdownRequest& a, const ::tokuly::plans::v1::UpdateCountdownRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateCountdownResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.countdown) obj["countdown"] = toJsonValue(*value.countdown);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateCountdownResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("countdown")) fromJsonValue(json["countdown"], out.countdown);
}
inline bool operator==(const ::tokuly::plans::v1::UpdateCountdownResponse& a, const ::tokuly::plans::v1::UpdateCountdownResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::UpdateCountdownResponse& a, const ::tokuly::plans::v1::UpdateCountdownResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateExpenseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.expense_id.empty()) obj["expenseId"] = toJsonValue(value.expense_id);
  if (value.expense) obj["expense"] = toJsonValue(*value.expense);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateExpenseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("expenseId")) fromJsonValue(json["expenseId"], out.expense_id);
  if (json.contains("expense")) fromJsonValue(json["expense"], out.expense);
}
inline bool operator==(const ::tokuly::plans::v1::UpdateExpenseRequest& a, const ::tokuly::plans::v1::UpdateExpenseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::UpdateExpenseRequest& a, const ::tokuly::plans::v1::UpdateExpenseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdateExpenseResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.expense) obj["expense"] = toJsonValue(*value.expense);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdateExpenseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("expense")) fromJsonValue(json["expense"], out.expense);
}
inline bool operator==(const ::tokuly::plans::v1::UpdateExpenseResponse& a, const ::tokuly::plans::v1::UpdateExpenseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::UpdateExpenseResponse& a, const ::tokuly::plans::v1::UpdateExpenseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdatePlanRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.plan_id.empty()) obj["planId"] = toJsonValue(value.plan_id);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (value.time) obj["time"] = toJsonValue(*value.time);
  if (value.place) obj["place"] = toJsonValue(*value.place);
  if (value.guests_can_invite) obj["guestsCanInvite"] = toJsonValue(*value.guests_can_invite);
  if (value.capacity) obj["capacity"] = toJsonValue(*value.capacity);
  if (value.remind_day_before) obj["remindDayBefore"] = toJsonValue(*value.remind_day_before);
  if (value.remind_minutes_before) obj["remindMinutesBefore"] = toJsonValue(*value.remind_minutes_before);
  if (value.currency) obj["currency"] = toJsonValue(*value.currency);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdatePlanRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("planId")) fromJsonValue(json["planId"], out.plan_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("time")) fromJsonValue(json["time"], out.time);
  if (json.contains("place")) fromJsonValue(json["place"], out.place);
  if (json.contains("guestsCanInvite")) fromJsonValue(json["guestsCanInvite"], out.guests_can_invite);
  if (json.contains("capacity")) fromJsonValue(json["capacity"], out.capacity);
  if (json.contains("remindDayBefore")) fromJsonValue(json["remindDayBefore"], out.remind_day_before);
  if (json.contains("remindMinutesBefore")) fromJsonValue(json["remindMinutesBefore"], out.remind_minutes_before);
  if (json.contains("currency")) fromJsonValue(json["currency"], out.currency);
}
inline bool operator==(const ::tokuly::plans::v1::UpdatePlanRequest& a, const ::tokuly::plans::v1::UpdatePlanRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::UpdatePlanRequest& a, const ::tokuly::plans::v1::UpdatePlanRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdatePlanResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.plan) obj["plan"] = toJsonValue(*value.plan);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdatePlanResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("plan")) fromJsonValue(json["plan"], out.plan);
}
inline bool operator==(const ::tokuly::plans::v1::UpdatePlanResponse& a, const ::tokuly::plans::v1::UpdatePlanResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::UpdatePlanResponse& a, const ::tokuly::plans::v1::UpdatePlanResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdatePlansSettingsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.share_birthday) obj["shareBirthday"] = toJsonValue(*value.share_birthday);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdatePlansSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("shareBirthday")) fromJsonValue(json["shareBirthday"], out.share_birthday);
}
inline bool operator==(const ::tokuly::plans::v1::UpdatePlansSettingsRequest& a, const ::tokuly::plans::v1::UpdatePlansSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::UpdatePlansSettingsRequest& a, const ::tokuly::plans::v1::UpdatePlansSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdatePlansSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdatePlansSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::plans::v1::UpdatePlansSettingsResponse& a, const ::tokuly::plans::v1::UpdatePlansSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::UpdatePlansSettingsResponse& a, const ::tokuly::plans::v1::UpdatePlansSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdatePollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (value.open_to_friends) obj["openToFriends"] = toJsonValue(*value.open_to_friends);
  if (value.deadline.seconds != 0 || value.deadline.nanos != 0) obj["deadline"] = toJsonValue(value.deadline);
  if (value.clear_deadline != 0) obj["clearDeadline"] = toJsonValue(value.clear_deadline);
  if (!value.add_slots.empty()) obj["addSlots"] = toJsonValue(value.add_slots);
  if (!value.remove_slot_ids.empty()) obj["removeSlotIds"] = toJsonValue(value.remove_slot_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdatePollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("openToFriends")) fromJsonValue(json["openToFriends"], out.open_to_friends);
  if (json.contains("deadline")) fromJsonValue(json["deadline"], out.deadline);
  if (json.contains("clearDeadline")) fromJsonValue(json["clearDeadline"], out.clear_deadline);
  if (json.contains("addSlots")) fromJsonValue(json["addSlots"], out.add_slots);
  if (json.contains("removeSlotIds")) fromJsonValue(json["removeSlotIds"], out.remove_slot_ids);
}
inline bool operator==(const ::tokuly::plans::v1::UpdatePollRequest& a, const ::tokuly::plans::v1::UpdatePollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::UpdatePollRequest& a, const ::tokuly::plans::v1::UpdatePollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::plans::v1::UpdatePollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::plans::v1::UpdatePollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
}
inline bool operator==(const ::tokuly::plans::v1::UpdatePollResponse& a, const ::tokuly::plans::v1::UpdatePollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::plans::v1::UpdatePollResponse& a, const ::tokuly::plans::v1::UpdatePollResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace plans
}  // namespace tokuly

