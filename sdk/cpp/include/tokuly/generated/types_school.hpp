// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/school/v1/school.proto), generator cpp-generate/1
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
namespace school {
namespace v1 {
struct Assignment;
struct CheerStudyRequest;
struct CheerStudyResponse;
struct ClassNow;
struct CloseStudyRoomRequest;
struct CloseStudyRoomResponse;
struct ControlStudyRoomTimerRequest;
struct ControlStudyRoomTimerResponse;
struct CopyFriendTimetableRequest;
struct CopyFriendTimetableResponse;
struct CreateAssignmentRequest;
struct CreateAssignmentResponse;
struct CreateDayOverrideRequest;
struct CreateDayOverrideResponse;
struct CreateExamRequest;
struct CreateExamResponse;
struct CreateStudyRoomRequest;
struct CreateStudyRoomResponse;
struct CreateSubjectRequest;
struct CreateSubjectResponse;
struct CreateTermRequest;
struct CreateTermResponse;
struct CreateTimetableChangeRequest;
struct CreateTimetableChangeResponse;
struct DayOverride;
struct DayTotal;
struct DeleteAssignmentRequest;
struct DeleteAssignmentResponse;
struct DeleteDayOverrideRequest;
struct DeleteDayOverrideResponse;
struct DeleteExamRequest;
struct DeleteExamResponse;
struct DeleteExamSubjectRequest;
struct DeleteExamSubjectResponse;
struct DeleteStudySessionRequest;
struct DeleteStudySessionResponse;
struct DeleteSubjectRequest;
struct DeleteSubjectResponse;
struct DeleteTermRequest;
struct DeleteTermResponse;
struct DeleteTimetableChangeRequest;
struct DeleteTimetableChangeResponse;
struct DeleteTimetableEntriesRequest;
struct DeleteTimetableEntriesResponse;
struct Exam;
struct ExamResult;
struct ExamSubject;
struct FindCommonFreePeriodsRequest;
struct FindCommonFreePeriodsResponse;
struct FreePeriod;
struct FriendStudying;
struct FriendTimetable;
struct GetCurrentStudySessionRequest;
struct GetCurrentStudySessionResponse;
struct GetDayRequest;
struct GetDayResponse;
struct GetExamRequest;
struct GetExamResponse;
struct GetFriendTimetableRequest;
struct GetFriendTimetableResponse;
struct GetNowRequest;
struct GetNowResponse;
struct GetSchoolSettingsRequest;
struct GetSchoolSettingsResponse;
struct GetStudyHeatmapRequest;
struct GetStudyHeatmapResponse;
struct GetStudyProgressRequest;
struct GetStudyProgressResponse;
struct GetStudyRankingRequest;
struct GetStudyRankingResponse;
struct GetStudyRoomRequest;
struct GetStudyRoomResponse;
struct GetStudySummaryRequest;
struct GetStudySummaryResponse;
struct GetTermRequest;
struct GetTermResponse;
struct HeartbeatStudySessionRequest;
struct HeartbeatStudySessionResponse;
struct InviteToStudyRoomRequest;
struct InviteToStudyRoomResponse;
struct JoinStudyRoomRequest;
struct JoinStudyRoomResponse;
struct LayoutPresetInfo;
struct LeaveStudyRoomRequest;
struct LeaveStudyRoomResponse;
struct ListAssignmentsRequest;
struct ListAssignmentsResponse;
struct ListDaysRequest;
struct ListDaysResponse;
struct ListExamsRequest;
struct ListExamsResponse;
struct ListFriendTimetablesRequest;
struct ListFriendTimetablesResponse;
struct ListLayoutPresetsRequest;
struct ListLayoutPresetsResponse;
struct ListStudyCheersRequest;
struct ListStudyCheersResponse;
struct ListStudyRoomsRequest;
struct ListStudyRoomsResponse;
struct ListStudySessionsRequest;
struct ListStudySessionsResponse;
struct ListStudyingFriendsRequest;
struct ListStudyingFriendsResponse;
struct ListSubjectsRequest;
struct ListSubjectsResponse;
struct ListTermsRequest;
struct ListTermsResponse;
struct LogStudySessionRequest;
struct LogStudySessionResponse;
struct PauseStudySessionRequest;
struct PauseStudySessionResponse;
struct Period;
struct PeriodLayout;
struct PomodoroConfig;
struct PutExamSubjectRequest;
struct PutExamSubjectResponse;
struct PutTimetableEntriesRequest;
struct PutTimetableEntriesResponse;
struct RankingEntry;
struct RemoveStudyRoomMemberRequest;
struct RemoveStudyRoomMemberResponse;
struct ResumeStudySessionRequest;
struct ResumeStudySessionResponse;
struct RoomClosed;
struct RoomLeft;
struct RoomMember;
struct RoomMemberLeft;
struct RoomReactionSent;
struct ScheduledClass;
struct SchoolEvent;
struct SchoolSettings;
struct SendStudyRoomReactionRequest;
struct SendStudyRoomReactionResponse;
struct SetExamResultRequest;
struct SetExamResultResponse;
struct SetStudyRoomSubjectRequest;
struct SetStudyRoomSubjectResponse;
struct SkipStudyPhaseRequest;
struct SkipStudyPhaseResponse;
struct StartStudySessionRequest;
struct StartStudySessionResponse;
struct StopStudySessionRequest;
struct StopStudySessionResponse;
struct StudyCheer;
struct StudyProgress;
struct StudyRoom;
struct StudySession;
struct StudyingFriend;
struct Subject;
struct SubjectLabel;
struct SubjectTotal;
struct Term;
struct TimerSnapshot;
struct TimetableChange;
struct TimetableDay;
struct TimetableEntry;
struct TimetableEntryInput;
struct UninviteFromStudyRoomRequest;
struct UninviteFromStudyRoomResponse;
struct UpdateAssignmentRequest;
struct UpdateAssignmentResponse;
struct UpdateExamRequest;
struct UpdateExamResponse;
struct UpdateSchoolSettingsRequest;
struct UpdateSchoolSettingsResponse;
struct UpdateStudyRoomRequest;
struct UpdateStudyRoomResponse;
struct UpdateStudySessionRequest;
struct UpdateStudySessionResponse;
struct UpdateSubjectRequest;
struct UpdateSubjectResponse;
struct UpdateTermRequest;
struct UpdateTermResponse;
struct UserIdList;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class AssignmentFilter : int32_t {
  ASSIGNMENT_FILTER_UNSPECIFIED = 0,
  ASSIGNMENT_FILTER_OPEN = 1,
  ASSIGNMENT_FILTER_DONE = 2,
  ASSIGNMENT_FILTER_ALL = 3,
};

enum class AssignmentUrgency : int32_t {
  ASSIGNMENT_URGENCY_UNSPECIFIED = 0,
  ASSIGNMENT_URGENCY_OVERDUE = 1,
  ASSIGNMENT_URGENCY_TODAY = 2,
  ASSIGNMENT_URGENCY_TOMORROW = 3,
  ASSIGNMENT_URGENCY_THIS_WEEK = 4,
  ASSIGNMENT_URGENCY_LATER = 5,
  ASSIGNMENT_URGENCY_DONE = 6,
};

enum class ChangeKind : int32_t {
  CHANGE_KIND_UNSPECIFIED = 0,
  CHANGE_KIND_CANCELLED = 1,
  CHANGE_KIND_MOVED = 2,
  CHANGE_KIND_REPLACED = 3,
  CHANGE_KIND_EXTRA = 4,
};

enum class ClassStatus : int32_t {
  CLASS_STATUS_UNSPECIFIED = 0,
  CLASS_STATUS_SCHEDULED = 1,
  CLASS_STATUS_CANCELLED = 2,
  CLASS_STATUS_REPLACED = 3,
  CLASS_STATUS_EXTRA = 4,
  CLASS_STATUS_MOVED_AWAY = 5,
  CLASS_STATUS_MOVED_HERE = 6,
};

enum class DayKind : int32_t {
  DAY_KIND_UNSPECIFIED = 0,
  DAY_KIND_SCHOOL_DAY = 1,
  DAY_KIND_DAY_OFF = 2,
  DAY_KIND_HOLIDAY = 3,
  DAY_KIND_OUT_OF_TERM = 4,
};

enum class DayOverrideKind : int32_t {
  DAY_OVERRIDE_KIND_UNSPECIFIED = 0,
  DAY_OVERRIDE_KIND_HOLIDAY = 1,
  DAY_OVERRIDE_KIND_CLASS_DAY = 2,
  DAY_OVERRIDE_KIND_WEEK_PATTERN = 3,
};

enum class ExamStatus : int32_t {
  EXAM_STATUS_UNSPECIFIED = 0,
  EXAM_STATUS_UPCOMING = 1,
  EXAM_STATUS_ONGOING = 2,
  EXAM_STATUS_FINISHED = 3,
};

enum class LayoutPreset : int32_t {
  LAYOUT_PRESET_UNSPECIFIED = 0,
  LAYOUT_PRESET_CUSTOM = 1,
  LAYOUT_PRESET_HIGH_SCHOOL_6 = 2,
  LAYOUT_PRESET_HIGH_SCHOOL_7 = 3,
  LAYOUT_PRESET_HIGH_SCHOOL_7_SHORT = 4,
  LAYOUT_PRESET_UNIVERSITY_90 = 5,
  LAYOUT_PRESET_UNIVERSITY_100 = 6,
  LAYOUT_PRESET_UNIVERSITY_105 = 7,
};

enum class RoomAudience : int32_t {
  ROOM_AUDIENCE_UNSPECIFIED = 0,
  ROOM_AUDIENCE_PUBLIC = 1,
  ROOM_AUDIENCE_FRIENDS = 2,
  ROOM_AUDIENCE_INVITED = 3,
};

enum class RoomCloseReason : int32_t {
  ROOM_CLOSE_REASON_UNSPECIFIED = 0,
  ROOM_CLOSE_REASON_HOST = 1,
  ROOM_CLOSE_REASON_EMPTY = 2,
  ROOM_CLOSE_REASON_REMOVED = 3,
};

enum class RoomLeaveReason : int32_t {
  ROOM_LEAVE_REASON_UNSPECIFIED = 0,
  ROOM_LEAVE_REASON_LEFT = 1,
  ROOM_LEAVE_REASON_IDLE = 2,
  ROOM_LEAVE_REASON_REMOVED = 3,
  ROOM_LEAVE_REASON_CLOSED = 4,
};

enum class RoomReaction : int32_t {
  ROOM_REACTION_UNSPECIFIED = 0,
  ROOM_REACTION_CHEER = 1,
  ROOM_REACTION_CLAP = 2,
  ROOM_REACTION_FIRE = 3,
  ROOM_REACTION_COFFEE = 4,
  ROOM_REACTION_WAVE = 5,
};

enum class RoomScope : int32_t {
  ROOM_SCOPE_UNSPECIFIED = 0,
  ROOM_SCOPE_PUBLIC = 1,
  ROOM_SCOPE_FRIENDS = 2,
  ROOM_SCOPE_MINE = 3,
};

enum class SessionSource : int32_t {
  SESSION_SOURCE_UNSPECIFIED = 0,
  SESSION_SOURCE_TIMER = 1,
  SESSION_SOURCE_ROOM = 2,
  SESSION_SOURCE_MANUAL = 3,
};

enum class SessionState : int32_t {
  SESSION_STATE_UNSPECIFIED = 0,
  SESSION_STATE_RUNNING = 1,
  SESSION_STATE_PAUSED = 2,
  SESSION_STATE_ENDED = 3,
};

enum class StatsPeriod : int32_t {
  STATS_PERIOD_UNSPECIFIED = 0,
  STATS_PERIOD_DAY = 1,
  STATS_PERIOD_WEEK = 2,
  STATS_PERIOD_MONTH = 3,
};

enum class StudyMode : int32_t {
  STUDY_MODE_UNSPECIFIED = 0,
  STUDY_MODE_STOPWATCH = 1,
  STUDY_MODE_POMODORO = 2,
};

enum class StudyVisibility : int32_t {
  STUDY_VISIBILITY_UNSPECIFIED = 0,
  STUDY_VISIBILITY_FRIENDS = 1,
  STUDY_VISIBILITY_NOBODY = 2,
};

enum class TimerAction : int32_t {
  TIMER_ACTION_UNSPECIFIED = 0,
  TIMER_ACTION_START = 1,
  TIMER_ACTION_PAUSE = 2,
  TIMER_ACTION_RESUME = 3,
  TIMER_ACTION_SKIP = 4,
  TIMER_ACTION_RESET = 5,
};

enum class TimerPhase : int32_t {
  TIMER_PHASE_UNSPECIFIED = 0,
  TIMER_PHASE_WORK = 1,
  TIMER_PHASE_BREAK = 2,
  TIMER_PHASE_LONG_BREAK = 3,
};

enum class TimerState : int32_t {
  TIMER_STATE_UNSPECIFIED = 0,
  TIMER_STATE_IDLE = 1,
  TIMER_STATE_RUNNING = 2,
  TIMER_STATE_PAUSED = 3,
};

enum class TimetableAudience : int32_t {
  TIMETABLE_AUDIENCE_UNSPECIFIED = 0,
  TIMETABLE_AUDIENCE_NOBODY = 1,
  TIMETABLE_AUDIENCE_CHOSEN = 2,
  TIMETABLE_AUDIENCE_FRIENDS = 3,
};

enum class WeekPattern : int32_t {
  WEEK_PATTERN_UNSPECIFIED = 0,
  WEEK_PATTERN_EVERY = 1,
  WEEK_PATTERN_A = 2,
  WEEK_PATTERN_B = 3,
};

enum class Weekday : int32_t {
  WEEKDAY_UNSPECIFIED = 0,
  WEEKDAY_MONDAY = 1,
  WEEKDAY_TUESDAY = 2,
  WEEKDAY_WEDNESDAY = 3,
  WEEKDAY_THURSDAY = 4,
  WEEKDAY_FRIDAY = 5,
  WEEKDAY_SATURDAY = 6,
  WEEKDAY_SUNDAY = 7,
};

struct Assignment {
  std::string id{};
  std::string title{};
  std::unique_ptr<::tokuly::school::v1::Subject> subject;
  ::tokuly::Timestamp due_at{};
  bool done{};
  ::tokuly::Timestamp done_at{};
  std::string memo{};
  ::tokuly::school::v1::AssignmentUrgency urgency{};
  bool remind{};
  std::unique_ptr<::tokuly::common::v1::Timestamps> timestamps;
};

struct CheerStudyRequest {
  std::string user_id{};
};

struct CheerStudyResponse {
  std::unique_ptr<::tokuly::school::v1::StudyCheer> cheer;
};

struct ClassNow {
  std::unique_ptr<::tokuly::school::v1::ScheduledClass> current;
  std::unique_ptr<::tokuly::school::v1::ScheduledClass> next;
  ::tokuly::Timestamp server_time{};
};

struct CloseStudyRoomRequest {
  std::string room_id{};
};

struct CloseStudyRoomResponse {
};

struct ControlStudyRoomTimerRequest {
  std::string room_id{};
  ::tokuly::school::v1::TimerAction action{};
};

struct ControlStudyRoomTimerResponse {
  std::unique_ptr<::tokuly::school::v1::TimerSnapshot> timer;
};

struct CopyFriendTimetableRequest {
  std::string user_id{};
  std::string term_id{};
  std::string target_term_id{};
  std::string name{};
  bool overwrite{};
};

struct CopyFriendTimetableResponse {
  std::unique_ptr<::tokuly::school::v1::Term> term;
  std::vector<std::unique_ptr<::tokuly::school::v1::TimetableEntry>> entries;
  int32_t copied_entry_count{};
  int32_t skipped_entry_count{};
  int32_t created_subject_count{};
};

struct CreateAssignmentRequest {
  std::string title{};
  std::string subject_id{};
  ::tokuly::Timestamp due_at{};
  std::string memo{};
  std::optional<bool> remind;
};

struct CreateAssignmentResponse {
  std::unique_ptr<::tokuly::school::v1::Assignment> assignment;
};

struct CreateDayOverrideRequest {
  std::string term_id{};
  std::string start_date{};
  std::string end_date{};
  ::tokuly::school::v1::DayOverrideKind kind{};
  std::string name{};
  ::tokuly::school::v1::Weekday follows_weekday{};
  ::tokuly::school::v1::WeekPattern week_pattern{};
};

struct CreateDayOverrideResponse {
  std::unique_ptr<::tokuly::school::v1::DayOverride> day_override;
};

struct CreateExamRequest {
  std::string name{};
  std::string start_date{};
  std::string end_date{};
  bool show_on_profile{};
  std::string memo{};
};

struct CreateExamResponse {
  std::unique_ptr<::tokuly::school::v1::Exam> exam;
};

struct CreateStudyRoomRequest {
  std::string title{};
  ::tokuly::school::v1::RoomAudience audience{};
  ::tokuly::school::v1::StudyMode mode{};
  std::unique_ptr<::tokuly::school::v1::PomodoroConfig> pomodoro;
  int32_t member_cap{};
  std::string subject_id{};
  std::vector<std::string> invite_user_ids;
};

struct CreateStudyRoomResponse {
  std::unique_ptr<::tokuly::school::v1::StudyRoom> room;
  std::unique_ptr<::tokuly::school::v1::StudySession> session;
  int32_t heartbeat_interval_seconds{};
};

struct CreateSubjectRequest {
  std::string name{};
  std::string short_name{};
  std::string color{};
  std::string emoji{};
  std::string teacher{};
  std::string room{};
};

struct CreateSubjectResponse {
  std::unique_ptr<::tokuly::school::v1::Subject> subject;
};

struct CreateTermRequest {
  std::string name{};
  std::string start_date{};
  std::string end_date{};
  std::unique_ptr<::tokuly::school::v1::PeriodLayout> layout;
  bool alternating_weeks{};
  std::string week_a_date{};
  std::optional<bool> observe_public_holidays;
  ::tokuly::school::v1::TimetableAudience audience{};
  std::vector<std::string> shared_with_user_ids;
  bool current{};
};

struct CreateTermResponse {
  std::unique_ptr<::tokuly::school::v1::Term> term;
};

struct CreateTimetableChangeRequest {
  std::string term_id{};
  std::string date{};
  int32_t period{};
  ::tokuly::school::v1::ChangeKind kind{};
  std::string subject_id{};
  std::string teacher{};
  std::string room{};
  std::string memo{};
  std::string to_date{};
  int32_t to_period{};
};

struct CreateTimetableChangeResponse {
  std::unique_ptr<::tokuly::school::v1::TimetableChange> change;
};

struct DayOverride {
  std::string id{};
  std::string term_id{};
  std::string start_date{};
  std::string end_date{};
  ::tokuly::school::v1::DayOverrideKind kind{};
  std::string name{};
  ::tokuly::school::v1::Weekday follows_weekday{};
  ::tokuly::school::v1::WeekPattern week_pattern{};
};

struct DayTotal {
  std::string date{};
  int32_t seconds{};
};

struct DeleteAssignmentRequest {
  std::string assignment_id{};
};

struct DeleteAssignmentResponse {
};

struct DeleteDayOverrideRequest {
  std::string day_override_id{};
};

struct DeleteDayOverrideResponse {
};

struct DeleteExamRequest {
  std::string exam_id{};
};

struct DeleteExamResponse {
};

struct DeleteExamSubjectRequest {
  std::string exam_subject_id{};
};

struct DeleteExamSubjectResponse {
};

struct DeleteStudySessionRequest {
  std::string session_id{};
};

struct DeleteStudySessionResponse {
};

struct DeleteSubjectRequest {
  std::string subject_id{};
};

struct DeleteSubjectResponse {
  bool archived{};
  int32_t removed_entry_count{};
};

struct DeleteTermRequest {
  std::string term_id{};
};

struct DeleteTermResponse {
};

struct DeleteTimetableChangeRequest {
  std::string change_id{};
};

struct DeleteTimetableChangeResponse {
};

struct DeleteTimetableEntriesRequest {
  std::string term_id{};
  std::vector<std::string> entry_ids;
};

struct DeleteTimetableEntriesResponse {
  int32_t deleted_count{};
};

struct Exam {
  std::string id{};
  std::string name{};
  std::string start_date{};
  std::string end_date{};
  ::tokuly::school::v1::ExamStatus status{};
  int32_t days_until_start{};
  int32_t days_left{};
  bool show_on_profile{};
  std::string memo{};
  std::vector<std::unique_ptr<::tokuly::school::v1::ExamSubject>> subjects;
  std::unique_ptr<::tokuly::common::v1::Timestamps> timestamps;
};

struct ExamResult {
  std::optional<int32_t> score;
  int32_t max_score{};
  std::optional<double> average;
  std::optional<int32_t> rank;
  std::string memo{};
};

struct ExamSubject {
  std::string id{};
  std::string exam_id{};
  std::unique_ptr<::tokuly::school::v1::Subject> subject;
  std::string date{};
  int32_t period{};
  std::string scope{};
  std::unique_ptr<::tokuly::school::v1::ExamResult> result;
};

struct FindCommonFreePeriodsRequest {
  std::string start_date{};
  int32_t days{};
  std::vector<std::string> user_ids;
};

struct FindCommonFreePeriodsResponse {
  std::vector<std::unique_ptr<::tokuly::school::v1::FreePeriod>> periods;
  std::vector<std::string> not_shared_user_ids;
};

struct FreePeriod {
  std::string date{};
  int32_t period{};
  ::tokuly::Timestamp starts_at{};
  ::tokuly::Timestamp ends_at{};
  int32_t start_minute{};
  int32_t end_minute{};
  bool between_classes{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> free_friends;
};

struct FriendStudying {
  std::string user_id{};
  bool studying{};
  std::unique_ptr<::tokuly::school::v1::StudyingFriend> friend_;
};

struct FriendTimetable {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::unique_ptr<::tokuly::school::v1::Term> term;
  std::unique_ptr<::tokuly::school::v1::ClassNow> now;
};

struct GetCurrentStudySessionRequest {
};

struct GetCurrentStudySessionResponse {
  std::unique_ptr<::tokuly::school::v1::StudySession> session;
  int32_t heartbeat_interval_seconds{};
  int32_t idle_timeout_seconds{};
};

struct GetDayRequest {
  std::string date{};
  std::string user_id{};
};

struct GetDayResponse {
  std::unique_ptr<::tokuly::school::v1::TimetableDay> day;
};

struct GetExamRequest {
  std::string exam_id{};
};

struct GetExamResponse {
  std::unique_ptr<::tokuly::school::v1::Exam> exam;
};

struct GetFriendTimetableRequest {
  std::string user_id{};
  std::string term_id{};
};

struct GetFriendTimetableResponse {
  std::unique_ptr<::tokuly::school::v1::Term> term;
  std::vector<std::unique_ptr<::tokuly::school::v1::TimetableEntry>> entries;
  std::vector<std::unique_ptr<::tokuly::school::v1::Term>> other_terms;
};

struct GetNowRequest {
  std::string user_id{};
};

struct GetNowResponse {
  std::unique_ptr<::tokuly::school::v1::ClassNow> now;
};

struct GetSchoolSettingsRequest {
};

struct GetSchoolSettingsResponse {
  std::unique_ptr<::tokuly::school::v1::SchoolSettings> settings;
};

struct GetStudyHeatmapRequest {
  std::string user_id{};
  std::string end_date{};
  int32_t days{};
};

struct GetStudyHeatmapResponse {
  std::string start_date{};
  std::string end_date{};
  std::vector<std::unique_ptr<::tokuly::school::v1::DayTotal>> days;
  int32_t max_seconds{};
  int32_t total_seconds{};
};

struct GetStudyProgressRequest {
};

struct GetStudyProgressResponse {
  std::unique_ptr<::tokuly::school::v1::StudyProgress> progress;
};

struct GetStudyRankingRequest {
  std::string anchor_date{};
};

struct GetStudyRankingResponse {
  bool joined{};
  std::string start_date{};
  std::string end_date{};
  std::vector<std::unique_ptr<::tokuly::school::v1::RankingEntry>> entries;
};

struct GetStudyRoomRequest {
  std::string room_id{};
};

struct GetStudyRoomResponse {
  std::unique_ptr<::tokuly::school::v1::StudyRoom> room;
};

struct GetStudySummaryRequest {
  ::tokuly::school::v1::StatsPeriod period{};
  std::string anchor_date{};
};

struct GetStudySummaryResponse {
  std::string start_date{};
  std::string end_date{};
  int32_t total_seconds{};
  int32_t previous_total_seconds{};
  std::vector<std::unique_ptr<::tokuly::school::v1::DayTotal>> days;
  std::vector<std::unique_ptr<::tokuly::school::v1::SubjectTotal>> subjects;
};

struct GetTermRequest {
  std::string term_id{};
};

struct GetTermResponse {
  std::unique_ptr<::tokuly::school::v1::Term> term;
  std::vector<std::unique_ptr<::tokuly::school::v1::TimetableEntry>> entries;
  std::vector<std::unique_ptr<::tokuly::school::v1::TimetableChange>> changes;
  std::vector<std::unique_ptr<::tokuly::school::v1::DayOverride>> day_overrides;
};

struct HeartbeatStudySessionRequest {
};

struct HeartbeatStudySessionResponse {
  std::unique_ptr<::tokuly::school::v1::StudySession> session;
  int32_t heartbeat_interval_seconds{};
};

struct InviteToStudyRoomRequest {
  std::string room_id{};
  std::vector<std::string> user_ids;
};

struct InviteToStudyRoomResponse {
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> invitees;
};

struct JoinStudyRoomRequest {
  std::string room_id{};
  std::string subject_id{};
};

struct JoinStudyRoomResponse {
  std::unique_ptr<::tokuly::school::v1::StudyRoom> room;
  std::unique_ptr<::tokuly::school::v1::StudySession> session;
  int32_t heartbeat_interval_seconds{};
};

struct LayoutPresetInfo {
  ::tokuly::school::v1::LayoutPreset preset{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> name;
  std::unique_ptr<::tokuly::common::v1::LocalizedText> description;
  std::unique_ptr<::tokuly::school::v1::PeriodLayout> layout;
};

struct LeaveStudyRoomRequest {
};

struct LeaveStudyRoomResponse {
  std::unique_ptr<::tokuly::school::v1::StudySession> session;
};

struct ListAssignmentsRequest {
  ::tokuly::school::v1::AssignmentFilter filter{};
  std::string subject_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListAssignmentsResponse {
  std::vector<std::unique_ptr<::tokuly::school::v1::Assignment>> assignments;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  int32_t open_count{};
  int32_t overdue_count{};
};

struct ListDaysRequest {
  std::string start_date{};
  std::string end_date{};
  std::string user_id{};
};

struct ListDaysResponse {
  std::vector<std::unique_ptr<::tokuly::school::v1::TimetableDay>> days;
};

struct ListExamsRequest {
};

struct ListExamsResponse {
  std::vector<std::unique_ptr<::tokuly::school::v1::Exam>> exams;
};

struct ListFriendTimetablesRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFriendTimetablesResponse {
  std::vector<std::unique_ptr<::tokuly::school::v1::FriendTimetable>> timetables;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListLayoutPresetsRequest {
};

struct ListLayoutPresetsResponse {
  std::vector<std::unique_ptr<::tokuly::school::v1::LayoutPresetInfo>> presets;
};

struct ListStudyCheersRequest {
  std::string session_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListStudyCheersResponse {
  std::vector<std::unique_ptr<::tokuly::school::v1::StudyCheer>> cheers;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListStudyRoomsRequest {
  ::tokuly::school::v1::RoomScope scope{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListStudyRoomsResponse {
  std::vector<std::unique_ptr<::tokuly::school::v1::StudyRoom>> rooms;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListStudySessionsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  std::string subject_id{};
  std::string from_date{};
  std::string to_date{};
};

struct ListStudySessionsResponse {
  std::vector<std::unique_ptr<::tokuly::school::v1::StudySession>> sessions;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListStudyingFriendsRequest {
};

struct ListStudyingFriendsResponse {
  std::vector<std::unique_ptr<::tokuly::school::v1::StudyingFriend>> friends;
};

struct ListSubjectsRequest {
  bool include_archived{};
};

struct ListSubjectsResponse {
  std::vector<std::unique_ptr<::tokuly::school::v1::Subject>> subjects;
};

struct ListTermsRequest {
};

struct ListTermsResponse {
  std::vector<std::unique_ptr<::tokuly::school::v1::Term>> terms;
};

struct LogStudySessionRequest {
  ::tokuly::Timestamp started_at{};
  ::tokuly::Timestamp ended_at{};
  std::string subject_id{};
  std::string memo{};
};

struct LogStudySessionResponse {
  std::unique_ptr<::tokuly::school::v1::StudySession> session;
};

struct PauseStudySessionRequest {
};

struct PauseStudySessionResponse {
  std::unique_ptr<::tokuly::school::v1::StudySession> session;
};

struct Period {
  int32_t number{};
  int32_t start_minute{};
  int32_t end_minute{};
  std::string label{};
};

struct PeriodLayout {
  ::tokuly::school::v1::LayoutPreset preset{};
  std::vector<std::unique_ptr<::tokuly::school::v1::Period>> periods;
  std::vector<::tokuly::school::v1::Weekday> weekdays;
};

struct PomodoroConfig {
  int32_t work_minutes{};
  int32_t break_minutes{};
  int32_t long_break_minutes{};
  int32_t rounds{};
};

struct PutExamSubjectRequest {
  std::string exam_id{};
  std::string exam_subject_id{};
  std::string subject_id{};
  std::string date{};
  int32_t period{};
  std::string scope{};
};

struct PutExamSubjectResponse {
  std::unique_ptr<::tokuly::school::v1::ExamSubject> exam_subject;
};

struct PutTimetableEntriesRequest {
  std::string term_id{};
  std::vector<std::unique_ptr<::tokuly::school::v1::TimetableEntryInput>> entries;
};

struct PutTimetableEntriesResponse {
  std::vector<std::unique_ptr<::tokuly::school::v1::TimetableEntry>> entries;
  std::vector<std::string> replaced_entry_ids;
};

struct RankingEntry {
  int32_t rank{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  int32_t seconds{};
  bool me{};
};

struct RemoveStudyRoomMemberRequest {
  std::string room_id{};
  std::string user_id{};
};

struct RemoveStudyRoomMemberResponse {
};

struct ResumeStudySessionRequest {
};

struct ResumeStudySessionResponse {
  std::unique_ptr<::tokuly::school::v1::StudySession> session;
};

struct RoomClosed {
  std::string room_id{};
  ::tokuly::school::v1::RoomCloseReason reason{};
};

struct RoomLeft {
  std::string room_id{};
  ::tokuly::school::v1::RoomLeaveReason reason{};
  std::unique_ptr<::tokuly::school::v1::StudySession> session;
};

struct RoomMember {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::unique_ptr<::tokuly::school::v1::SubjectLabel> subject;
  ::tokuly::Timestamp joined_at{};
  int32_t studied_seconds{};
  bool host{};
};

struct RoomMemberLeft {
  std::string user_id{};
  ::tokuly::school::v1::RoomLeaveReason reason{};
  int32_t member_count{};
};

struct RoomReactionSent {
  std::unique_ptr<::tokuly::common::v1::UserSummary> from;
  ::tokuly::school::v1::RoomReaction reaction{};
  std::string to_user_id{};
};

struct ScheduledClass {
  std::string date{};
  int32_t period{};
  ::tokuly::Timestamp starts_at{};
  ::tokuly::Timestamp ends_at{};
  int32_t start_minute{};
  int32_t end_minute{};
  ::tokuly::school::v1::ClassStatus status{};
  std::unique_ptr<::tokuly::school::v1::Subject> subject;
  std::string teacher{};
  std::string room{};
  std::string color{};
  std::string memo{};
  std::string entry_id{};
  std::string change_id{};
  std::string other_date{};
  int32_t other_period{};
  std::unique_ptr<::tokuly::school::v1::Subject> original_subject;
};

struct SchoolEvent {
  struct Oneof_event_session { std::unique_ptr<::tokuly::school::v1::StudySession> value; };
  struct Oneof_event_friend_studying { std::unique_ptr<::tokuly::school::v1::FriendStudying> value; };
  struct Oneof_event_cheer { std::unique_ptr<::tokuly::school::v1::StudyCheer> value; };
  struct Oneof_event_room_invitation { std::unique_ptr<::tokuly::school::v1::StudyRoom> value; };
  struct Oneof_event_room_left { std::unique_ptr<::tokuly::school::v1::RoomLeft> value; };
  struct Oneof_event_room_timer { std::unique_ptr<::tokuly::school::v1::TimerSnapshot> value; };
  struct Oneof_event_room_member_joined { std::unique_ptr<::tokuly::school::v1::RoomMember> value; };
  struct Oneof_event_room_member_left { std::unique_ptr<::tokuly::school::v1::RoomMemberLeft> value; };
  struct Oneof_event_room_member_updated { std::unique_ptr<::tokuly::school::v1::RoomMember> value; };
  struct Oneof_event_room_reaction { std::unique_ptr<::tokuly::school::v1::RoomReactionSent> value; };
  struct Oneof_event_room_updated { std::unique_ptr<::tokuly::school::v1::StudyRoom> value; };
  struct Oneof_event_room_closed { std::unique_ptr<::tokuly::school::v1::RoomClosed> value; };
  enum class EventCase { kNone = 0, kSession, kFriendStudying, kCheer, kRoomInvitation, kRoomLeft, kRoomTimer, kRoomMemberJoined, kRoomMemberLeft, kRoomMemberUpdated, kRoomReaction, kRoomUpdated, kRoomClosed };
  std::variant<std::monostate, Oneof_event_session, Oneof_event_friend_studying, Oneof_event_cheer, Oneof_event_room_invitation, Oneof_event_room_left, Oneof_event_room_timer, Oneof_event_room_member_joined, Oneof_event_room_member_left, Oneof_event_room_member_updated, Oneof_event_room_reaction, Oneof_event_room_updated, Oneof_event_room_closed> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_session>(event)) return EventCase::kSession;
    if (std::holds_alternative<Oneof_event_friend_studying>(event)) return EventCase::kFriendStudying;
    if (std::holds_alternative<Oneof_event_cheer>(event)) return EventCase::kCheer;
    if (std::holds_alternative<Oneof_event_room_invitation>(event)) return EventCase::kRoomInvitation;
    if (std::holds_alternative<Oneof_event_room_left>(event)) return EventCase::kRoomLeft;
    if (std::holds_alternative<Oneof_event_room_timer>(event)) return EventCase::kRoomTimer;
    if (std::holds_alternative<Oneof_event_room_member_joined>(event)) return EventCase::kRoomMemberJoined;
    if (std::holds_alternative<Oneof_event_room_member_left>(event)) return EventCase::kRoomMemberLeft;
    if (std::holds_alternative<Oneof_event_room_member_updated>(event)) return EventCase::kRoomMemberUpdated;
    if (std::holds_alternative<Oneof_event_room_reaction>(event)) return EventCase::kRoomReaction;
    if (std::holds_alternative<Oneof_event_room_updated>(event)) return EventCase::kRoomUpdated;
    if (std::holds_alternative<Oneof_event_room_closed>(event)) return EventCase::kRoomClosed;
    return EventCase::kNone;
  }
};

struct SchoolSettings {
  int32_t class_soon_minutes{};
  ::tokuly::school::v1::StudyVisibility study_visibility{};
  bool share_study_activity{};
  bool join_ranking{};
  bool cheer_notifications{};
  int32_t daily_goal_minutes{};
  std::unique_ptr<::tokuly::school::v1::PomodoroConfig> pomodoro;
  bool assignment_reminders{};
};

struct SendStudyRoomReactionRequest {
  ::tokuly::school::v1::RoomReaction reaction{};
  std::string to_user_id{};
};

struct SendStudyRoomReactionResponse {
};

struct SetExamResultRequest {
  std::string exam_subject_id{};
  std::unique_ptr<::tokuly::school::v1::ExamResult> result;
};

struct SetExamResultResponse {
  std::unique_ptr<::tokuly::school::v1::ExamSubject> exam_subject;
};

struct SetStudyRoomSubjectRequest {
  std::string subject_id{};
};

struct SetStudyRoomSubjectResponse {
  std::unique_ptr<::tokuly::school::v1::StudySession> session;
};

struct SkipStudyPhaseRequest {
};

struct SkipStudyPhaseResponse {
  std::unique_ptr<::tokuly::school::v1::StudySession> session;
};

struct StartStudySessionRequest {
  ::tokuly::school::v1::StudyMode mode{};
  std::unique_ptr<::tokuly::school::v1::PomodoroConfig> pomodoro;
  std::string subject_id{};
  std::string memo{};
};

struct StartStudySessionResponse {
  std::unique_ptr<::tokuly::school::v1::StudySession> session;
  int32_t heartbeat_interval_seconds{};
  int32_t idle_timeout_seconds{};
};

struct StopStudySessionRequest {
  std::optional<std::string> memo;
};

struct StopStudySessionResponse {
  std::unique_ptr<::tokuly::school::v1::StudySession> session;
  std::unique_ptr<::tokuly::school::v1::StudyProgress> progress;
};

struct StudyCheer {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> from;
  std::string session_id{};
  ::tokuly::Timestamp created_at{};
};

struct StudyProgress {
  std::string date{};
  int32_t today_seconds{};
  int32_t goal_minutes{};
  bool goal_reached{};
  int32_t streak_days{};
  int32_t longest_streak_days{};
  int32_t week_seconds{};
  int64_t total_seconds{};
};

struct StudyRoom {
  std::string id{};
  std::string title{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> host;
  ::tokuly::school::v1::RoomAudience audience{};
  std::unique_ptr<::tokuly::school::v1::TimerSnapshot> timer;
  int32_t member_count{};
  int32_t member_cap{};
  std::vector<std::unique_ptr<::tokuly::school::v1::RoomMember>> members;
  bool joined{};
  bool host_present{};
  bool invited{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> invitees;
  std::string topic{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp closed_at{};
};

struct StudySession {
  std::string id{};
  ::tokuly::school::v1::SessionState state{};
  ::tokuly::school::v1::SessionSource source{};
  std::unique_ptr<::tokuly::school::v1::Subject> subject;
  std::string memo{};
  ::tokuly::Timestamp started_at{};
  ::tokuly::Timestamp ended_at{};
  int32_t studied_seconds{};
  std::unique_ptr<::tokuly::school::v1::TimerSnapshot> timer;
  std::string room_id{};
  bool auto_stopped{};
  int32_t cheer_count{};
};

struct StudyingFriend {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string session_id{};
  ::tokuly::school::v1::SessionState state{};
  std::unique_ptr<::tokuly::school::v1::SubjectLabel> subject;
  ::tokuly::Timestamp started_at{};
  int32_t studied_seconds{};
  ::tokuly::school::v1::TimerPhase phase{};
  std::string room_id{};
  std::string room_title{};
  ::tokuly::Timestamp server_time{};
};

struct Subject {
  std::string id{};
  std::string name{};
  std::string short_name{};
  std::string color{};
  std::string emoji{};
  std::string teacher{};
  std::string room{};
  bool archived{};
  std::unique_ptr<::tokuly::common::v1::Timestamps> timestamps;
};

struct SubjectLabel {
  std::string name{};
  std::string emoji{};
  std::string color{};
};

struct SubjectTotal {
  std::unique_ptr<::tokuly::school::v1::Subject> subject;
  int32_t seconds{};
};

struct Term {
  std::string id{};
  std::string owner_id{};
  std::string name{};
  std::string start_date{};
  std::string end_date{};
  bool current{};
  std::unique_ptr<::tokuly::school::v1::PeriodLayout> layout;
  bool alternating_weeks{};
  std::string week_a_date{};
  bool observe_public_holidays{};
  ::tokuly::school::v1::TimetableAudience audience{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> shared_with;
  std::unique_ptr<::tokuly::common::v1::UserSummary> copied_from;
  int32_t entry_count{};
  std::unique_ptr<::tokuly::common::v1::Timestamps> timestamps;
};

struct TimerSnapshot {
  ::tokuly::school::v1::StudyMode mode{};
  std::unique_ptr<::tokuly::school::v1::PomodoroConfig> pomodoro;
  ::tokuly::school::v1::TimerState state{};
  ::tokuly::school::v1::TimerPhase phase{};
  int32_t round{};
  ::tokuly::Timestamp phase_started_at{};
  ::tokuly::Timestamp phase_ends_at{};
  int32_t phase_remaining_seconds{};
  int32_t elapsed_seconds{};
  ::tokuly::Timestamp server_time{};
};

struct TimetableChange {
  std::string id{};
  std::string term_id{};
  std::string date{};
  int32_t period{};
  ::tokuly::school::v1::ChangeKind kind{};
  std::unique_ptr<::tokuly::school::v1::Subject> subject;
  std::string teacher{};
  std::string room{};
  std::string memo{};
  std::string to_date{};
  int32_t to_period{};
};

struct TimetableDay {
  std::string date{};
  ::tokuly::school::v1::Weekday weekday{};
  ::tokuly::school::v1::DayKind kind{};
  std::string term_id{};
  std::string term_name{};
  std::string label{};
  ::tokuly::school::v1::WeekPattern week_pattern{};
  ::tokuly::school::v1::Weekday follows_weekday{};
  std::vector<std::unique_ptr<::tokuly::school::v1::ScheduledClass>> classes;
  std::vector<std::unique_ptr<::tokuly::school::v1::Period>> periods;
};

struct TimetableEntry {
  std::string id{};
  std::string term_id{};
  ::tokuly::school::v1::Weekday weekday{};
  int32_t period{};
  ::tokuly::school::v1::WeekPattern week_pattern{};
  std::unique_ptr<::tokuly::school::v1::Subject> subject;
  std::string teacher{};
  std::string room{};
  std::string color{};
  std::string memo{};
};

struct TimetableEntryInput {
  ::tokuly::school::v1::Weekday weekday{};
  int32_t period{};
  ::tokuly::school::v1::WeekPattern week_pattern{};
  std::string subject_id{};
  std::string teacher{};
  std::string room{};
  std::string color{};
  std::string memo{};
};

struct UninviteFromStudyRoomRequest {
  std::string room_id{};
  std::string user_id{};
};

struct UninviteFromStudyRoomResponse {
};

struct UpdateAssignmentRequest {
  std::string assignment_id{};
  std::optional<std::string> title;
  std::optional<std::string> subject_id;
  ::tokuly::Timestamp due_at{};
  std::optional<std::string> memo;
  std::optional<bool> done;
  std::optional<bool> remind;
};

struct UpdateAssignmentResponse {
  std::unique_ptr<::tokuly::school::v1::Assignment> assignment;
};

struct UpdateExamRequest {
  std::string exam_id{};
  std::optional<std::string> name;
  std::optional<std::string> start_date;
  std::optional<std::string> end_date;
  std::optional<bool> show_on_profile;
  std::optional<std::string> memo;
};

struct UpdateExamResponse {
  std::unique_ptr<::tokuly::school::v1::Exam> exam;
};

struct UpdateSchoolSettingsRequest {
  std::optional<int32_t> class_soon_minutes;
  std::optional<::tokuly::school::v1::StudyVisibility> study_visibility;
  std::optional<bool> share_study_activity;
  std::optional<bool> join_ranking;
  std::optional<bool> cheer_notifications;
  std::optional<int32_t> daily_goal_minutes;
  std::unique_ptr<::tokuly::school::v1::PomodoroConfig> pomodoro;
  std::optional<bool> assignment_reminders;
};

struct UpdateSchoolSettingsResponse {
  std::unique_ptr<::tokuly::school::v1::SchoolSettings> settings;
};

struct UpdateStudyRoomRequest {
  std::string room_id{};
  std::optional<std::string> title;
  ::tokuly::school::v1::RoomAudience audience{};
  std::optional<int32_t> member_cap;
  ::tokuly::school::v1::StudyMode mode{};
  std::unique_ptr<::tokuly::school::v1::PomodoroConfig> pomodoro;
};

struct UpdateStudyRoomResponse {
  std::unique_ptr<::tokuly::school::v1::StudyRoom> room;
};

struct UpdateStudySessionRequest {
  std::string session_id{};
  std::optional<std::string> subject_id;
  std::optional<std::string> memo;
  ::tokuly::Timestamp started_at{};
  ::tokuly::Timestamp ended_at{};
};

struct UpdateStudySessionResponse {
  std::unique_ptr<::tokuly::school::v1::StudySession> session;
};

struct UpdateSubjectRequest {
  std::string subject_id{};
  std::optional<std::string> name;
  std::optional<std::string> short_name;
  std::optional<std::string> color;
  std::optional<std::string> emoji;
  std::optional<std::string> teacher;
  std::optional<std::string> room;
  std::optional<bool> archived;
};

struct UpdateSubjectResponse {
  std::unique_ptr<::tokuly::school::v1::Subject> subject;
};

struct UpdateTermRequest {
  std::string term_id{};
  std::optional<std::string> name;
  std::optional<std::string> start_date;
  std::optional<std::string> end_date;
  std::unique_ptr<::tokuly::school::v1::PeriodLayout> layout;
  std::optional<bool> alternating_weeks;
  std::optional<std::string> week_a_date;
  std::optional<bool> observe_public_holidays;
  ::tokuly::school::v1::TimetableAudience audience{};
  std::unique_ptr<::tokuly::school::v1::UserIdList> shared_with;
  std::optional<bool> current;
};

struct UpdateTermResponse {
  std::unique_ptr<::tokuly::school::v1::Term> term;
  int32_t removed_entry_count{};
};

struct UserIdList {
  std::vector<std::string> user_ids;
};

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::AssignmentFilter value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::AssignmentFilter& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::AssignmentUrgency value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::AssignmentUrgency& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::ChangeKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ChangeKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::ClassStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ClassStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::DayKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DayKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::DayOverrideKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DayOverrideKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::ExamStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ExamStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::LayoutPreset value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::LayoutPreset& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::RoomAudience value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomAudience& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::RoomCloseReason value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomCloseReason& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::RoomLeaveReason value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomLeaveReason& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::RoomReaction value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomReaction& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::RoomScope value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomScope& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::SessionSource value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SessionSource& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::SessionState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SessionState& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::StatsPeriod value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StatsPeriod& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::StudyMode value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StudyMode& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::StudyVisibility value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StudyVisibility& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::TimerAction value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimerAction& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::TimerPhase value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimerPhase& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::TimerState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimerState& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::TimetableAudience value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimetableAudience& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::WeekPattern value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::WeekPattern& out);
inline ::tokuly::Json toJsonValue(::tokuly::school::v1::Weekday value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::Weekday& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::Assignment& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::Assignment& out);
inline bool operator==(const ::tokuly::school::v1::Assignment& a, const ::tokuly::school::v1::Assignment& b);
inline bool operator!=(const ::tokuly::school::v1::Assignment& a, const ::tokuly::school::v1::Assignment& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CheerStudyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CheerStudyRequest& out);
inline bool operator==(const ::tokuly::school::v1::CheerStudyRequest& a, const ::tokuly::school::v1::CheerStudyRequest& b);
inline bool operator!=(const ::tokuly::school::v1::CheerStudyRequest& a, const ::tokuly::school::v1::CheerStudyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CheerStudyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CheerStudyResponse& out);
inline bool operator==(const ::tokuly::school::v1::CheerStudyResponse& a, const ::tokuly::school::v1::CheerStudyResponse& b);
inline bool operator!=(const ::tokuly::school::v1::CheerStudyResponse& a, const ::tokuly::school::v1::CheerStudyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ClassNow& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ClassNow& out);
inline bool operator==(const ::tokuly::school::v1::ClassNow& a, const ::tokuly::school::v1::ClassNow& b);
inline bool operator!=(const ::tokuly::school::v1::ClassNow& a, const ::tokuly::school::v1::ClassNow& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CloseStudyRoomRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CloseStudyRoomRequest& out);
inline bool operator==(const ::tokuly::school::v1::CloseStudyRoomRequest& a, const ::tokuly::school::v1::CloseStudyRoomRequest& b);
inline bool operator!=(const ::tokuly::school::v1::CloseStudyRoomRequest& a, const ::tokuly::school::v1::CloseStudyRoomRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CloseStudyRoomResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CloseStudyRoomResponse& out);
inline bool operator==(const ::tokuly::school::v1::CloseStudyRoomResponse& a, const ::tokuly::school::v1::CloseStudyRoomResponse& b);
inline bool operator!=(const ::tokuly::school::v1::CloseStudyRoomResponse& a, const ::tokuly::school::v1::CloseStudyRoomResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ControlStudyRoomTimerRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ControlStudyRoomTimerRequest& out);
inline bool operator==(const ::tokuly::school::v1::ControlStudyRoomTimerRequest& a, const ::tokuly::school::v1::ControlStudyRoomTimerRequest& b);
inline bool operator!=(const ::tokuly::school::v1::ControlStudyRoomTimerRequest& a, const ::tokuly::school::v1::ControlStudyRoomTimerRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ControlStudyRoomTimerResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ControlStudyRoomTimerResponse& out);
inline bool operator==(const ::tokuly::school::v1::ControlStudyRoomTimerResponse& a, const ::tokuly::school::v1::ControlStudyRoomTimerResponse& b);
inline bool operator!=(const ::tokuly::school::v1::ControlStudyRoomTimerResponse& a, const ::tokuly::school::v1::ControlStudyRoomTimerResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CopyFriendTimetableRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CopyFriendTimetableRequest& out);
inline bool operator==(const ::tokuly::school::v1::CopyFriendTimetableRequest& a, const ::tokuly::school::v1::CopyFriendTimetableRequest& b);
inline bool operator!=(const ::tokuly::school::v1::CopyFriendTimetableRequest& a, const ::tokuly::school::v1::CopyFriendTimetableRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CopyFriendTimetableResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CopyFriendTimetableResponse& out);
inline bool operator==(const ::tokuly::school::v1::CopyFriendTimetableResponse& a, const ::tokuly::school::v1::CopyFriendTimetableResponse& b);
inline bool operator!=(const ::tokuly::school::v1::CopyFriendTimetableResponse& a, const ::tokuly::school::v1::CopyFriendTimetableResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateAssignmentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateAssignmentRequest& out);
inline bool operator==(const ::tokuly::school::v1::CreateAssignmentRequest& a, const ::tokuly::school::v1::CreateAssignmentRequest& b);
inline bool operator!=(const ::tokuly::school::v1::CreateAssignmentRequest& a, const ::tokuly::school::v1::CreateAssignmentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateAssignmentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateAssignmentResponse& out);
inline bool operator==(const ::tokuly::school::v1::CreateAssignmentResponse& a, const ::tokuly::school::v1::CreateAssignmentResponse& b);
inline bool operator!=(const ::tokuly::school::v1::CreateAssignmentResponse& a, const ::tokuly::school::v1::CreateAssignmentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateDayOverrideRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateDayOverrideRequest& out);
inline bool operator==(const ::tokuly::school::v1::CreateDayOverrideRequest& a, const ::tokuly::school::v1::CreateDayOverrideRequest& b);
inline bool operator!=(const ::tokuly::school::v1::CreateDayOverrideRequest& a, const ::tokuly::school::v1::CreateDayOverrideRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateDayOverrideResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateDayOverrideResponse& out);
inline bool operator==(const ::tokuly::school::v1::CreateDayOverrideResponse& a, const ::tokuly::school::v1::CreateDayOverrideResponse& b);
inline bool operator!=(const ::tokuly::school::v1::CreateDayOverrideResponse& a, const ::tokuly::school::v1::CreateDayOverrideResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateExamRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateExamRequest& out);
inline bool operator==(const ::tokuly::school::v1::CreateExamRequest& a, const ::tokuly::school::v1::CreateExamRequest& b);
inline bool operator!=(const ::tokuly::school::v1::CreateExamRequest& a, const ::tokuly::school::v1::CreateExamRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateExamResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateExamResponse& out);
inline bool operator==(const ::tokuly::school::v1::CreateExamResponse& a, const ::tokuly::school::v1::CreateExamResponse& b);
inline bool operator!=(const ::tokuly::school::v1::CreateExamResponse& a, const ::tokuly::school::v1::CreateExamResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateStudyRoomRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateStudyRoomRequest& out);
inline bool operator==(const ::tokuly::school::v1::CreateStudyRoomRequest& a, const ::tokuly::school::v1::CreateStudyRoomRequest& b);
inline bool operator!=(const ::tokuly::school::v1::CreateStudyRoomRequest& a, const ::tokuly::school::v1::CreateStudyRoomRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateStudyRoomResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateStudyRoomResponse& out);
inline bool operator==(const ::tokuly::school::v1::CreateStudyRoomResponse& a, const ::tokuly::school::v1::CreateStudyRoomResponse& b);
inline bool operator!=(const ::tokuly::school::v1::CreateStudyRoomResponse& a, const ::tokuly::school::v1::CreateStudyRoomResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateSubjectRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateSubjectRequest& out);
inline bool operator==(const ::tokuly::school::v1::CreateSubjectRequest& a, const ::tokuly::school::v1::CreateSubjectRequest& b);
inline bool operator!=(const ::tokuly::school::v1::CreateSubjectRequest& a, const ::tokuly::school::v1::CreateSubjectRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateSubjectResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateSubjectResponse& out);
inline bool operator==(const ::tokuly::school::v1::CreateSubjectResponse& a, const ::tokuly::school::v1::CreateSubjectResponse& b);
inline bool operator!=(const ::tokuly::school::v1::CreateSubjectResponse& a, const ::tokuly::school::v1::CreateSubjectResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateTermRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateTermRequest& out);
inline bool operator==(const ::tokuly::school::v1::CreateTermRequest& a, const ::tokuly::school::v1::CreateTermRequest& b);
inline bool operator!=(const ::tokuly::school::v1::CreateTermRequest& a, const ::tokuly::school::v1::CreateTermRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateTermResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateTermResponse& out);
inline bool operator==(const ::tokuly::school::v1::CreateTermResponse& a, const ::tokuly::school::v1::CreateTermResponse& b);
inline bool operator!=(const ::tokuly::school::v1::CreateTermResponse& a, const ::tokuly::school::v1::CreateTermResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateTimetableChangeRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateTimetableChangeRequest& out);
inline bool operator==(const ::tokuly::school::v1::CreateTimetableChangeRequest& a, const ::tokuly::school::v1::CreateTimetableChangeRequest& b);
inline bool operator!=(const ::tokuly::school::v1::CreateTimetableChangeRequest& a, const ::tokuly::school::v1::CreateTimetableChangeRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateTimetableChangeResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateTimetableChangeResponse& out);
inline bool operator==(const ::tokuly::school::v1::CreateTimetableChangeResponse& a, const ::tokuly::school::v1::CreateTimetableChangeResponse& b);
inline bool operator!=(const ::tokuly::school::v1::CreateTimetableChangeResponse& a, const ::tokuly::school::v1::CreateTimetableChangeResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DayOverride& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DayOverride& out);
inline bool operator==(const ::tokuly::school::v1::DayOverride& a, const ::tokuly::school::v1::DayOverride& b);
inline bool operator!=(const ::tokuly::school::v1::DayOverride& a, const ::tokuly::school::v1::DayOverride& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DayTotal& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DayTotal& out);
inline bool operator==(const ::tokuly::school::v1::DayTotal& a, const ::tokuly::school::v1::DayTotal& b);
inline bool operator!=(const ::tokuly::school::v1::DayTotal& a, const ::tokuly::school::v1::DayTotal& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteAssignmentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteAssignmentRequest& out);
inline bool operator==(const ::tokuly::school::v1::DeleteAssignmentRequest& a, const ::tokuly::school::v1::DeleteAssignmentRequest& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteAssignmentRequest& a, const ::tokuly::school::v1::DeleteAssignmentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteAssignmentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteAssignmentResponse& out);
inline bool operator==(const ::tokuly::school::v1::DeleteAssignmentResponse& a, const ::tokuly::school::v1::DeleteAssignmentResponse& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteAssignmentResponse& a, const ::tokuly::school::v1::DeleteAssignmentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteDayOverrideRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteDayOverrideRequest& out);
inline bool operator==(const ::tokuly::school::v1::DeleteDayOverrideRequest& a, const ::tokuly::school::v1::DeleteDayOverrideRequest& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteDayOverrideRequest& a, const ::tokuly::school::v1::DeleteDayOverrideRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteDayOverrideResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteDayOverrideResponse& out);
inline bool operator==(const ::tokuly::school::v1::DeleteDayOverrideResponse& a, const ::tokuly::school::v1::DeleteDayOverrideResponse& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteDayOverrideResponse& a, const ::tokuly::school::v1::DeleteDayOverrideResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteExamRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteExamRequest& out);
inline bool operator==(const ::tokuly::school::v1::DeleteExamRequest& a, const ::tokuly::school::v1::DeleteExamRequest& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteExamRequest& a, const ::tokuly::school::v1::DeleteExamRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteExamResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteExamResponse& out);
inline bool operator==(const ::tokuly::school::v1::DeleteExamResponse& a, const ::tokuly::school::v1::DeleteExamResponse& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteExamResponse& a, const ::tokuly::school::v1::DeleteExamResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteExamSubjectRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteExamSubjectRequest& out);
inline bool operator==(const ::tokuly::school::v1::DeleteExamSubjectRequest& a, const ::tokuly::school::v1::DeleteExamSubjectRequest& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteExamSubjectRequest& a, const ::tokuly::school::v1::DeleteExamSubjectRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteExamSubjectResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteExamSubjectResponse& out);
inline bool operator==(const ::tokuly::school::v1::DeleteExamSubjectResponse& a, const ::tokuly::school::v1::DeleteExamSubjectResponse& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteExamSubjectResponse& a, const ::tokuly::school::v1::DeleteExamSubjectResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteStudySessionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteStudySessionRequest& out);
inline bool operator==(const ::tokuly::school::v1::DeleteStudySessionRequest& a, const ::tokuly::school::v1::DeleteStudySessionRequest& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteStudySessionRequest& a, const ::tokuly::school::v1::DeleteStudySessionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteStudySessionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteStudySessionResponse& out);
inline bool operator==(const ::tokuly::school::v1::DeleteStudySessionResponse& a, const ::tokuly::school::v1::DeleteStudySessionResponse& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteStudySessionResponse& a, const ::tokuly::school::v1::DeleteStudySessionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteSubjectRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteSubjectRequest& out);
inline bool operator==(const ::tokuly::school::v1::DeleteSubjectRequest& a, const ::tokuly::school::v1::DeleteSubjectRequest& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteSubjectRequest& a, const ::tokuly::school::v1::DeleteSubjectRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteSubjectResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteSubjectResponse& out);
inline bool operator==(const ::tokuly::school::v1::DeleteSubjectResponse& a, const ::tokuly::school::v1::DeleteSubjectResponse& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteSubjectResponse& a, const ::tokuly::school::v1::DeleteSubjectResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteTermRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteTermRequest& out);
inline bool operator==(const ::tokuly::school::v1::DeleteTermRequest& a, const ::tokuly::school::v1::DeleteTermRequest& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteTermRequest& a, const ::tokuly::school::v1::DeleteTermRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteTermResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteTermResponse& out);
inline bool operator==(const ::tokuly::school::v1::DeleteTermResponse& a, const ::tokuly::school::v1::DeleteTermResponse& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteTermResponse& a, const ::tokuly::school::v1::DeleteTermResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteTimetableChangeRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteTimetableChangeRequest& out);
inline bool operator==(const ::tokuly::school::v1::DeleteTimetableChangeRequest& a, const ::tokuly::school::v1::DeleteTimetableChangeRequest& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteTimetableChangeRequest& a, const ::tokuly::school::v1::DeleteTimetableChangeRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteTimetableChangeResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteTimetableChangeResponse& out);
inline bool operator==(const ::tokuly::school::v1::DeleteTimetableChangeResponse& a, const ::tokuly::school::v1::DeleteTimetableChangeResponse& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteTimetableChangeResponse& a, const ::tokuly::school::v1::DeleteTimetableChangeResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteTimetableEntriesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteTimetableEntriesRequest& out);
inline bool operator==(const ::tokuly::school::v1::DeleteTimetableEntriesRequest& a, const ::tokuly::school::v1::DeleteTimetableEntriesRequest& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteTimetableEntriesRequest& a, const ::tokuly::school::v1::DeleteTimetableEntriesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteTimetableEntriesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteTimetableEntriesResponse& out);
inline bool operator==(const ::tokuly::school::v1::DeleteTimetableEntriesResponse& a, const ::tokuly::school::v1::DeleteTimetableEntriesResponse& b);
inline bool operator!=(const ::tokuly::school::v1::DeleteTimetableEntriesResponse& a, const ::tokuly::school::v1::DeleteTimetableEntriesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::Exam& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::Exam& out);
inline bool operator==(const ::tokuly::school::v1::Exam& a, const ::tokuly::school::v1::Exam& b);
inline bool operator!=(const ::tokuly::school::v1::Exam& a, const ::tokuly::school::v1::Exam& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ExamResult& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ExamResult& out);
inline bool operator==(const ::tokuly::school::v1::ExamResult& a, const ::tokuly::school::v1::ExamResult& b);
inline bool operator!=(const ::tokuly::school::v1::ExamResult& a, const ::tokuly::school::v1::ExamResult& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ExamSubject& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ExamSubject& out);
inline bool operator==(const ::tokuly::school::v1::ExamSubject& a, const ::tokuly::school::v1::ExamSubject& b);
inline bool operator!=(const ::tokuly::school::v1::ExamSubject& a, const ::tokuly::school::v1::ExamSubject& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::FindCommonFreePeriodsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::FindCommonFreePeriodsRequest& out);
inline bool operator==(const ::tokuly::school::v1::FindCommonFreePeriodsRequest& a, const ::tokuly::school::v1::FindCommonFreePeriodsRequest& b);
inline bool operator!=(const ::tokuly::school::v1::FindCommonFreePeriodsRequest& a, const ::tokuly::school::v1::FindCommonFreePeriodsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::FindCommonFreePeriodsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::FindCommonFreePeriodsResponse& out);
inline bool operator==(const ::tokuly::school::v1::FindCommonFreePeriodsResponse& a, const ::tokuly::school::v1::FindCommonFreePeriodsResponse& b);
inline bool operator!=(const ::tokuly::school::v1::FindCommonFreePeriodsResponse& a, const ::tokuly::school::v1::FindCommonFreePeriodsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::FreePeriod& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::FreePeriod& out);
inline bool operator==(const ::tokuly::school::v1::FreePeriod& a, const ::tokuly::school::v1::FreePeriod& b);
inline bool operator!=(const ::tokuly::school::v1::FreePeriod& a, const ::tokuly::school::v1::FreePeriod& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::FriendStudying& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::FriendStudying& out);
inline bool operator==(const ::tokuly::school::v1::FriendStudying& a, const ::tokuly::school::v1::FriendStudying& b);
inline bool operator!=(const ::tokuly::school::v1::FriendStudying& a, const ::tokuly::school::v1::FriendStudying& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::FriendTimetable& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::FriendTimetable& out);
inline bool operator==(const ::tokuly::school::v1::FriendTimetable& a, const ::tokuly::school::v1::FriendTimetable& b);
inline bool operator!=(const ::tokuly::school::v1::FriendTimetable& a, const ::tokuly::school::v1::FriendTimetable& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetCurrentStudySessionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetCurrentStudySessionRequest& out);
inline bool operator==(const ::tokuly::school::v1::GetCurrentStudySessionRequest& a, const ::tokuly::school::v1::GetCurrentStudySessionRequest& b);
inline bool operator!=(const ::tokuly::school::v1::GetCurrentStudySessionRequest& a, const ::tokuly::school::v1::GetCurrentStudySessionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetCurrentStudySessionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetCurrentStudySessionResponse& out);
inline bool operator==(const ::tokuly::school::v1::GetCurrentStudySessionResponse& a, const ::tokuly::school::v1::GetCurrentStudySessionResponse& b);
inline bool operator!=(const ::tokuly::school::v1::GetCurrentStudySessionResponse& a, const ::tokuly::school::v1::GetCurrentStudySessionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetDayRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetDayRequest& out);
inline bool operator==(const ::tokuly::school::v1::GetDayRequest& a, const ::tokuly::school::v1::GetDayRequest& b);
inline bool operator!=(const ::tokuly::school::v1::GetDayRequest& a, const ::tokuly::school::v1::GetDayRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetDayResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetDayResponse& out);
inline bool operator==(const ::tokuly::school::v1::GetDayResponse& a, const ::tokuly::school::v1::GetDayResponse& b);
inline bool operator!=(const ::tokuly::school::v1::GetDayResponse& a, const ::tokuly::school::v1::GetDayResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetExamRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetExamRequest& out);
inline bool operator==(const ::tokuly::school::v1::GetExamRequest& a, const ::tokuly::school::v1::GetExamRequest& b);
inline bool operator!=(const ::tokuly::school::v1::GetExamRequest& a, const ::tokuly::school::v1::GetExamRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetExamResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetExamResponse& out);
inline bool operator==(const ::tokuly::school::v1::GetExamResponse& a, const ::tokuly::school::v1::GetExamResponse& b);
inline bool operator!=(const ::tokuly::school::v1::GetExamResponse& a, const ::tokuly::school::v1::GetExamResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetFriendTimetableRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetFriendTimetableRequest& out);
inline bool operator==(const ::tokuly::school::v1::GetFriendTimetableRequest& a, const ::tokuly::school::v1::GetFriendTimetableRequest& b);
inline bool operator!=(const ::tokuly::school::v1::GetFriendTimetableRequest& a, const ::tokuly::school::v1::GetFriendTimetableRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetFriendTimetableResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetFriendTimetableResponse& out);
inline bool operator==(const ::tokuly::school::v1::GetFriendTimetableResponse& a, const ::tokuly::school::v1::GetFriendTimetableResponse& b);
inline bool operator!=(const ::tokuly::school::v1::GetFriendTimetableResponse& a, const ::tokuly::school::v1::GetFriendTimetableResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetNowRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetNowRequest& out);
inline bool operator==(const ::tokuly::school::v1::GetNowRequest& a, const ::tokuly::school::v1::GetNowRequest& b);
inline bool operator!=(const ::tokuly::school::v1::GetNowRequest& a, const ::tokuly::school::v1::GetNowRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetNowResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetNowResponse& out);
inline bool operator==(const ::tokuly::school::v1::GetNowResponse& a, const ::tokuly::school::v1::GetNowResponse& b);
inline bool operator!=(const ::tokuly::school::v1::GetNowResponse& a, const ::tokuly::school::v1::GetNowResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetSchoolSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetSchoolSettingsRequest& out);
inline bool operator==(const ::tokuly::school::v1::GetSchoolSettingsRequest& a, const ::tokuly::school::v1::GetSchoolSettingsRequest& b);
inline bool operator!=(const ::tokuly::school::v1::GetSchoolSettingsRequest& a, const ::tokuly::school::v1::GetSchoolSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetSchoolSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetSchoolSettingsResponse& out);
inline bool operator==(const ::tokuly::school::v1::GetSchoolSettingsResponse& a, const ::tokuly::school::v1::GetSchoolSettingsResponse& b);
inline bool operator!=(const ::tokuly::school::v1::GetSchoolSettingsResponse& a, const ::tokuly::school::v1::GetSchoolSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyHeatmapRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyHeatmapRequest& out);
inline bool operator==(const ::tokuly::school::v1::GetStudyHeatmapRequest& a, const ::tokuly::school::v1::GetStudyHeatmapRequest& b);
inline bool operator!=(const ::tokuly::school::v1::GetStudyHeatmapRequest& a, const ::tokuly::school::v1::GetStudyHeatmapRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyHeatmapResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyHeatmapResponse& out);
inline bool operator==(const ::tokuly::school::v1::GetStudyHeatmapResponse& a, const ::tokuly::school::v1::GetStudyHeatmapResponse& b);
inline bool operator!=(const ::tokuly::school::v1::GetStudyHeatmapResponse& a, const ::tokuly::school::v1::GetStudyHeatmapResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyProgressRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyProgressRequest& out);
inline bool operator==(const ::tokuly::school::v1::GetStudyProgressRequest& a, const ::tokuly::school::v1::GetStudyProgressRequest& b);
inline bool operator!=(const ::tokuly::school::v1::GetStudyProgressRequest& a, const ::tokuly::school::v1::GetStudyProgressRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyProgressResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyProgressResponse& out);
inline bool operator==(const ::tokuly::school::v1::GetStudyProgressResponse& a, const ::tokuly::school::v1::GetStudyProgressResponse& b);
inline bool operator!=(const ::tokuly::school::v1::GetStudyProgressResponse& a, const ::tokuly::school::v1::GetStudyProgressResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyRankingRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyRankingRequest& out);
inline bool operator==(const ::tokuly::school::v1::GetStudyRankingRequest& a, const ::tokuly::school::v1::GetStudyRankingRequest& b);
inline bool operator!=(const ::tokuly::school::v1::GetStudyRankingRequest& a, const ::tokuly::school::v1::GetStudyRankingRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyRankingResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyRankingResponse& out);
inline bool operator==(const ::tokuly::school::v1::GetStudyRankingResponse& a, const ::tokuly::school::v1::GetStudyRankingResponse& b);
inline bool operator!=(const ::tokuly::school::v1::GetStudyRankingResponse& a, const ::tokuly::school::v1::GetStudyRankingResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyRoomRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyRoomRequest& out);
inline bool operator==(const ::tokuly::school::v1::GetStudyRoomRequest& a, const ::tokuly::school::v1::GetStudyRoomRequest& b);
inline bool operator!=(const ::tokuly::school::v1::GetStudyRoomRequest& a, const ::tokuly::school::v1::GetStudyRoomRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyRoomResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyRoomResponse& out);
inline bool operator==(const ::tokuly::school::v1::GetStudyRoomResponse& a, const ::tokuly::school::v1::GetStudyRoomResponse& b);
inline bool operator!=(const ::tokuly::school::v1::GetStudyRoomResponse& a, const ::tokuly::school::v1::GetStudyRoomResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudySummaryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudySummaryRequest& out);
inline bool operator==(const ::tokuly::school::v1::GetStudySummaryRequest& a, const ::tokuly::school::v1::GetStudySummaryRequest& b);
inline bool operator!=(const ::tokuly::school::v1::GetStudySummaryRequest& a, const ::tokuly::school::v1::GetStudySummaryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudySummaryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudySummaryResponse& out);
inline bool operator==(const ::tokuly::school::v1::GetStudySummaryResponse& a, const ::tokuly::school::v1::GetStudySummaryResponse& b);
inline bool operator!=(const ::tokuly::school::v1::GetStudySummaryResponse& a, const ::tokuly::school::v1::GetStudySummaryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetTermRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetTermRequest& out);
inline bool operator==(const ::tokuly::school::v1::GetTermRequest& a, const ::tokuly::school::v1::GetTermRequest& b);
inline bool operator!=(const ::tokuly::school::v1::GetTermRequest& a, const ::tokuly::school::v1::GetTermRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetTermResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetTermResponse& out);
inline bool operator==(const ::tokuly::school::v1::GetTermResponse& a, const ::tokuly::school::v1::GetTermResponse& b);
inline bool operator!=(const ::tokuly::school::v1::GetTermResponse& a, const ::tokuly::school::v1::GetTermResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::HeartbeatStudySessionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::HeartbeatStudySessionRequest& out);
inline bool operator==(const ::tokuly::school::v1::HeartbeatStudySessionRequest& a, const ::tokuly::school::v1::HeartbeatStudySessionRequest& b);
inline bool operator!=(const ::tokuly::school::v1::HeartbeatStudySessionRequest& a, const ::tokuly::school::v1::HeartbeatStudySessionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::HeartbeatStudySessionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::HeartbeatStudySessionResponse& out);
inline bool operator==(const ::tokuly::school::v1::HeartbeatStudySessionResponse& a, const ::tokuly::school::v1::HeartbeatStudySessionResponse& b);
inline bool operator!=(const ::tokuly::school::v1::HeartbeatStudySessionResponse& a, const ::tokuly::school::v1::HeartbeatStudySessionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::InviteToStudyRoomRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::InviteToStudyRoomRequest& out);
inline bool operator==(const ::tokuly::school::v1::InviteToStudyRoomRequest& a, const ::tokuly::school::v1::InviteToStudyRoomRequest& b);
inline bool operator!=(const ::tokuly::school::v1::InviteToStudyRoomRequest& a, const ::tokuly::school::v1::InviteToStudyRoomRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::InviteToStudyRoomResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::InviteToStudyRoomResponse& out);
inline bool operator==(const ::tokuly::school::v1::InviteToStudyRoomResponse& a, const ::tokuly::school::v1::InviteToStudyRoomResponse& b);
inline bool operator!=(const ::tokuly::school::v1::InviteToStudyRoomResponse& a, const ::tokuly::school::v1::InviteToStudyRoomResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::JoinStudyRoomRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::JoinStudyRoomRequest& out);
inline bool operator==(const ::tokuly::school::v1::JoinStudyRoomRequest& a, const ::tokuly::school::v1::JoinStudyRoomRequest& b);
inline bool operator!=(const ::tokuly::school::v1::JoinStudyRoomRequest& a, const ::tokuly::school::v1::JoinStudyRoomRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::JoinStudyRoomResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::JoinStudyRoomResponse& out);
inline bool operator==(const ::tokuly::school::v1::JoinStudyRoomResponse& a, const ::tokuly::school::v1::JoinStudyRoomResponse& b);
inline bool operator!=(const ::tokuly::school::v1::JoinStudyRoomResponse& a, const ::tokuly::school::v1::JoinStudyRoomResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::LayoutPresetInfo& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::LayoutPresetInfo& out);
inline bool operator==(const ::tokuly::school::v1::LayoutPresetInfo& a, const ::tokuly::school::v1::LayoutPresetInfo& b);
inline bool operator!=(const ::tokuly::school::v1::LayoutPresetInfo& a, const ::tokuly::school::v1::LayoutPresetInfo& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::LeaveStudyRoomRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::LeaveStudyRoomRequest& out);
inline bool operator==(const ::tokuly::school::v1::LeaveStudyRoomRequest& a, const ::tokuly::school::v1::LeaveStudyRoomRequest& b);
inline bool operator!=(const ::tokuly::school::v1::LeaveStudyRoomRequest& a, const ::tokuly::school::v1::LeaveStudyRoomRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::LeaveStudyRoomResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::LeaveStudyRoomResponse& out);
inline bool operator==(const ::tokuly::school::v1::LeaveStudyRoomResponse& a, const ::tokuly::school::v1::LeaveStudyRoomResponse& b);
inline bool operator!=(const ::tokuly::school::v1::LeaveStudyRoomResponse& a, const ::tokuly::school::v1::LeaveStudyRoomResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListAssignmentsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListAssignmentsRequest& out);
inline bool operator==(const ::tokuly::school::v1::ListAssignmentsRequest& a, const ::tokuly::school::v1::ListAssignmentsRequest& b);
inline bool operator!=(const ::tokuly::school::v1::ListAssignmentsRequest& a, const ::tokuly::school::v1::ListAssignmentsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListAssignmentsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListAssignmentsResponse& out);
inline bool operator==(const ::tokuly::school::v1::ListAssignmentsResponse& a, const ::tokuly::school::v1::ListAssignmentsResponse& b);
inline bool operator!=(const ::tokuly::school::v1::ListAssignmentsResponse& a, const ::tokuly::school::v1::ListAssignmentsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListDaysRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListDaysRequest& out);
inline bool operator==(const ::tokuly::school::v1::ListDaysRequest& a, const ::tokuly::school::v1::ListDaysRequest& b);
inline bool operator!=(const ::tokuly::school::v1::ListDaysRequest& a, const ::tokuly::school::v1::ListDaysRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListDaysResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListDaysResponse& out);
inline bool operator==(const ::tokuly::school::v1::ListDaysResponse& a, const ::tokuly::school::v1::ListDaysResponse& b);
inline bool operator!=(const ::tokuly::school::v1::ListDaysResponse& a, const ::tokuly::school::v1::ListDaysResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListExamsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListExamsRequest& out);
inline bool operator==(const ::tokuly::school::v1::ListExamsRequest& a, const ::tokuly::school::v1::ListExamsRequest& b);
inline bool operator!=(const ::tokuly::school::v1::ListExamsRequest& a, const ::tokuly::school::v1::ListExamsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListExamsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListExamsResponse& out);
inline bool operator==(const ::tokuly::school::v1::ListExamsResponse& a, const ::tokuly::school::v1::ListExamsResponse& b);
inline bool operator!=(const ::tokuly::school::v1::ListExamsResponse& a, const ::tokuly::school::v1::ListExamsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListFriendTimetablesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListFriendTimetablesRequest& out);
inline bool operator==(const ::tokuly::school::v1::ListFriendTimetablesRequest& a, const ::tokuly::school::v1::ListFriendTimetablesRequest& b);
inline bool operator!=(const ::tokuly::school::v1::ListFriendTimetablesRequest& a, const ::tokuly::school::v1::ListFriendTimetablesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListFriendTimetablesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListFriendTimetablesResponse& out);
inline bool operator==(const ::tokuly::school::v1::ListFriendTimetablesResponse& a, const ::tokuly::school::v1::ListFriendTimetablesResponse& b);
inline bool operator!=(const ::tokuly::school::v1::ListFriendTimetablesResponse& a, const ::tokuly::school::v1::ListFriendTimetablesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListLayoutPresetsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListLayoutPresetsRequest& out);
inline bool operator==(const ::tokuly::school::v1::ListLayoutPresetsRequest& a, const ::tokuly::school::v1::ListLayoutPresetsRequest& b);
inline bool operator!=(const ::tokuly::school::v1::ListLayoutPresetsRequest& a, const ::tokuly::school::v1::ListLayoutPresetsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListLayoutPresetsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListLayoutPresetsResponse& out);
inline bool operator==(const ::tokuly::school::v1::ListLayoutPresetsResponse& a, const ::tokuly::school::v1::ListLayoutPresetsResponse& b);
inline bool operator!=(const ::tokuly::school::v1::ListLayoutPresetsResponse& a, const ::tokuly::school::v1::ListLayoutPresetsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudyCheersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudyCheersRequest& out);
inline bool operator==(const ::tokuly::school::v1::ListStudyCheersRequest& a, const ::tokuly::school::v1::ListStudyCheersRequest& b);
inline bool operator!=(const ::tokuly::school::v1::ListStudyCheersRequest& a, const ::tokuly::school::v1::ListStudyCheersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudyCheersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudyCheersResponse& out);
inline bool operator==(const ::tokuly::school::v1::ListStudyCheersResponse& a, const ::tokuly::school::v1::ListStudyCheersResponse& b);
inline bool operator!=(const ::tokuly::school::v1::ListStudyCheersResponse& a, const ::tokuly::school::v1::ListStudyCheersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudyRoomsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudyRoomsRequest& out);
inline bool operator==(const ::tokuly::school::v1::ListStudyRoomsRequest& a, const ::tokuly::school::v1::ListStudyRoomsRequest& b);
inline bool operator!=(const ::tokuly::school::v1::ListStudyRoomsRequest& a, const ::tokuly::school::v1::ListStudyRoomsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudyRoomsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudyRoomsResponse& out);
inline bool operator==(const ::tokuly::school::v1::ListStudyRoomsResponse& a, const ::tokuly::school::v1::ListStudyRoomsResponse& b);
inline bool operator!=(const ::tokuly::school::v1::ListStudyRoomsResponse& a, const ::tokuly::school::v1::ListStudyRoomsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudySessionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudySessionsRequest& out);
inline bool operator==(const ::tokuly::school::v1::ListStudySessionsRequest& a, const ::tokuly::school::v1::ListStudySessionsRequest& b);
inline bool operator!=(const ::tokuly::school::v1::ListStudySessionsRequest& a, const ::tokuly::school::v1::ListStudySessionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudySessionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudySessionsResponse& out);
inline bool operator==(const ::tokuly::school::v1::ListStudySessionsResponse& a, const ::tokuly::school::v1::ListStudySessionsResponse& b);
inline bool operator!=(const ::tokuly::school::v1::ListStudySessionsResponse& a, const ::tokuly::school::v1::ListStudySessionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudyingFriendsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudyingFriendsRequest& out);
inline bool operator==(const ::tokuly::school::v1::ListStudyingFriendsRequest& a, const ::tokuly::school::v1::ListStudyingFriendsRequest& b);
inline bool operator!=(const ::tokuly::school::v1::ListStudyingFriendsRequest& a, const ::tokuly::school::v1::ListStudyingFriendsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudyingFriendsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudyingFriendsResponse& out);
inline bool operator==(const ::tokuly::school::v1::ListStudyingFriendsResponse& a, const ::tokuly::school::v1::ListStudyingFriendsResponse& b);
inline bool operator!=(const ::tokuly::school::v1::ListStudyingFriendsResponse& a, const ::tokuly::school::v1::ListStudyingFriendsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListSubjectsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListSubjectsRequest& out);
inline bool operator==(const ::tokuly::school::v1::ListSubjectsRequest& a, const ::tokuly::school::v1::ListSubjectsRequest& b);
inline bool operator!=(const ::tokuly::school::v1::ListSubjectsRequest& a, const ::tokuly::school::v1::ListSubjectsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListSubjectsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListSubjectsResponse& out);
inline bool operator==(const ::tokuly::school::v1::ListSubjectsResponse& a, const ::tokuly::school::v1::ListSubjectsResponse& b);
inline bool operator!=(const ::tokuly::school::v1::ListSubjectsResponse& a, const ::tokuly::school::v1::ListSubjectsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListTermsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListTermsRequest& out);
inline bool operator==(const ::tokuly::school::v1::ListTermsRequest& a, const ::tokuly::school::v1::ListTermsRequest& b);
inline bool operator!=(const ::tokuly::school::v1::ListTermsRequest& a, const ::tokuly::school::v1::ListTermsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListTermsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListTermsResponse& out);
inline bool operator==(const ::tokuly::school::v1::ListTermsResponse& a, const ::tokuly::school::v1::ListTermsResponse& b);
inline bool operator!=(const ::tokuly::school::v1::ListTermsResponse& a, const ::tokuly::school::v1::ListTermsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::LogStudySessionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::LogStudySessionRequest& out);
inline bool operator==(const ::tokuly::school::v1::LogStudySessionRequest& a, const ::tokuly::school::v1::LogStudySessionRequest& b);
inline bool operator!=(const ::tokuly::school::v1::LogStudySessionRequest& a, const ::tokuly::school::v1::LogStudySessionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::LogStudySessionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::LogStudySessionResponse& out);
inline bool operator==(const ::tokuly::school::v1::LogStudySessionResponse& a, const ::tokuly::school::v1::LogStudySessionResponse& b);
inline bool operator!=(const ::tokuly::school::v1::LogStudySessionResponse& a, const ::tokuly::school::v1::LogStudySessionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PauseStudySessionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PauseStudySessionRequest& out);
inline bool operator==(const ::tokuly::school::v1::PauseStudySessionRequest& a, const ::tokuly::school::v1::PauseStudySessionRequest& b);
inline bool operator!=(const ::tokuly::school::v1::PauseStudySessionRequest& a, const ::tokuly::school::v1::PauseStudySessionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PauseStudySessionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PauseStudySessionResponse& out);
inline bool operator==(const ::tokuly::school::v1::PauseStudySessionResponse& a, const ::tokuly::school::v1::PauseStudySessionResponse& b);
inline bool operator!=(const ::tokuly::school::v1::PauseStudySessionResponse& a, const ::tokuly::school::v1::PauseStudySessionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::Period& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::Period& out);
inline bool operator==(const ::tokuly::school::v1::Period& a, const ::tokuly::school::v1::Period& b);
inline bool operator!=(const ::tokuly::school::v1::Period& a, const ::tokuly::school::v1::Period& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PeriodLayout& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PeriodLayout& out);
inline bool operator==(const ::tokuly::school::v1::PeriodLayout& a, const ::tokuly::school::v1::PeriodLayout& b);
inline bool operator!=(const ::tokuly::school::v1::PeriodLayout& a, const ::tokuly::school::v1::PeriodLayout& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PomodoroConfig& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PomodoroConfig& out);
inline bool operator==(const ::tokuly::school::v1::PomodoroConfig& a, const ::tokuly::school::v1::PomodoroConfig& b);
inline bool operator!=(const ::tokuly::school::v1::PomodoroConfig& a, const ::tokuly::school::v1::PomodoroConfig& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PutExamSubjectRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PutExamSubjectRequest& out);
inline bool operator==(const ::tokuly::school::v1::PutExamSubjectRequest& a, const ::tokuly::school::v1::PutExamSubjectRequest& b);
inline bool operator!=(const ::tokuly::school::v1::PutExamSubjectRequest& a, const ::tokuly::school::v1::PutExamSubjectRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PutExamSubjectResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PutExamSubjectResponse& out);
inline bool operator==(const ::tokuly::school::v1::PutExamSubjectResponse& a, const ::tokuly::school::v1::PutExamSubjectResponse& b);
inline bool operator!=(const ::tokuly::school::v1::PutExamSubjectResponse& a, const ::tokuly::school::v1::PutExamSubjectResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PutTimetableEntriesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PutTimetableEntriesRequest& out);
inline bool operator==(const ::tokuly::school::v1::PutTimetableEntriesRequest& a, const ::tokuly::school::v1::PutTimetableEntriesRequest& b);
inline bool operator!=(const ::tokuly::school::v1::PutTimetableEntriesRequest& a, const ::tokuly::school::v1::PutTimetableEntriesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PutTimetableEntriesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PutTimetableEntriesResponse& out);
inline bool operator==(const ::tokuly::school::v1::PutTimetableEntriesResponse& a, const ::tokuly::school::v1::PutTimetableEntriesResponse& b);
inline bool operator!=(const ::tokuly::school::v1::PutTimetableEntriesResponse& a, const ::tokuly::school::v1::PutTimetableEntriesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RankingEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RankingEntry& out);
inline bool operator==(const ::tokuly::school::v1::RankingEntry& a, const ::tokuly::school::v1::RankingEntry& b);
inline bool operator!=(const ::tokuly::school::v1::RankingEntry& a, const ::tokuly::school::v1::RankingEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RemoveStudyRoomMemberRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RemoveStudyRoomMemberRequest& out);
inline bool operator==(const ::tokuly::school::v1::RemoveStudyRoomMemberRequest& a, const ::tokuly::school::v1::RemoveStudyRoomMemberRequest& b);
inline bool operator!=(const ::tokuly::school::v1::RemoveStudyRoomMemberRequest& a, const ::tokuly::school::v1::RemoveStudyRoomMemberRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RemoveStudyRoomMemberResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RemoveStudyRoomMemberResponse& out);
inline bool operator==(const ::tokuly::school::v1::RemoveStudyRoomMemberResponse& a, const ::tokuly::school::v1::RemoveStudyRoomMemberResponse& b);
inline bool operator!=(const ::tokuly::school::v1::RemoveStudyRoomMemberResponse& a, const ::tokuly::school::v1::RemoveStudyRoomMemberResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ResumeStudySessionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ResumeStudySessionRequest& out);
inline bool operator==(const ::tokuly::school::v1::ResumeStudySessionRequest& a, const ::tokuly::school::v1::ResumeStudySessionRequest& b);
inline bool operator!=(const ::tokuly::school::v1::ResumeStudySessionRequest& a, const ::tokuly::school::v1::ResumeStudySessionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ResumeStudySessionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ResumeStudySessionResponse& out);
inline bool operator==(const ::tokuly::school::v1::ResumeStudySessionResponse& a, const ::tokuly::school::v1::ResumeStudySessionResponse& b);
inline bool operator!=(const ::tokuly::school::v1::ResumeStudySessionResponse& a, const ::tokuly::school::v1::ResumeStudySessionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RoomClosed& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomClosed& out);
inline bool operator==(const ::tokuly::school::v1::RoomClosed& a, const ::tokuly::school::v1::RoomClosed& b);
inline bool operator!=(const ::tokuly::school::v1::RoomClosed& a, const ::tokuly::school::v1::RoomClosed& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RoomLeft& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomLeft& out);
inline bool operator==(const ::tokuly::school::v1::RoomLeft& a, const ::tokuly::school::v1::RoomLeft& b);
inline bool operator!=(const ::tokuly::school::v1::RoomLeft& a, const ::tokuly::school::v1::RoomLeft& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RoomMember& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomMember& out);
inline bool operator==(const ::tokuly::school::v1::RoomMember& a, const ::tokuly::school::v1::RoomMember& b);
inline bool operator!=(const ::tokuly::school::v1::RoomMember& a, const ::tokuly::school::v1::RoomMember& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RoomMemberLeft& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomMemberLeft& out);
inline bool operator==(const ::tokuly::school::v1::RoomMemberLeft& a, const ::tokuly::school::v1::RoomMemberLeft& b);
inline bool operator!=(const ::tokuly::school::v1::RoomMemberLeft& a, const ::tokuly::school::v1::RoomMemberLeft& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RoomReactionSent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomReactionSent& out);
inline bool operator==(const ::tokuly::school::v1::RoomReactionSent& a, const ::tokuly::school::v1::RoomReactionSent& b);
inline bool operator!=(const ::tokuly::school::v1::RoomReactionSent& a, const ::tokuly::school::v1::RoomReactionSent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ScheduledClass& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ScheduledClass& out);
inline bool operator==(const ::tokuly::school::v1::ScheduledClass& a, const ::tokuly::school::v1::ScheduledClass& b);
inline bool operator!=(const ::tokuly::school::v1::ScheduledClass& a, const ::tokuly::school::v1::ScheduledClass& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SchoolEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SchoolEvent& out);
inline bool operator==(const ::tokuly::school::v1::SchoolEvent& a, const ::tokuly::school::v1::SchoolEvent& b);
inline bool operator!=(const ::tokuly::school::v1::SchoolEvent& a, const ::tokuly::school::v1::SchoolEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SchoolSettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SchoolSettings& out);
inline bool operator==(const ::tokuly::school::v1::SchoolSettings& a, const ::tokuly::school::v1::SchoolSettings& b);
inline bool operator!=(const ::tokuly::school::v1::SchoolSettings& a, const ::tokuly::school::v1::SchoolSettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SendStudyRoomReactionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SendStudyRoomReactionRequest& out);
inline bool operator==(const ::tokuly::school::v1::SendStudyRoomReactionRequest& a, const ::tokuly::school::v1::SendStudyRoomReactionRequest& b);
inline bool operator!=(const ::tokuly::school::v1::SendStudyRoomReactionRequest& a, const ::tokuly::school::v1::SendStudyRoomReactionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SendStudyRoomReactionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SendStudyRoomReactionResponse& out);
inline bool operator==(const ::tokuly::school::v1::SendStudyRoomReactionResponse& a, const ::tokuly::school::v1::SendStudyRoomReactionResponse& b);
inline bool operator!=(const ::tokuly::school::v1::SendStudyRoomReactionResponse& a, const ::tokuly::school::v1::SendStudyRoomReactionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SetExamResultRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SetExamResultRequest& out);
inline bool operator==(const ::tokuly::school::v1::SetExamResultRequest& a, const ::tokuly::school::v1::SetExamResultRequest& b);
inline bool operator!=(const ::tokuly::school::v1::SetExamResultRequest& a, const ::tokuly::school::v1::SetExamResultRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SetExamResultResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SetExamResultResponse& out);
inline bool operator==(const ::tokuly::school::v1::SetExamResultResponse& a, const ::tokuly::school::v1::SetExamResultResponse& b);
inline bool operator!=(const ::tokuly::school::v1::SetExamResultResponse& a, const ::tokuly::school::v1::SetExamResultResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SetStudyRoomSubjectRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SetStudyRoomSubjectRequest& out);
inline bool operator==(const ::tokuly::school::v1::SetStudyRoomSubjectRequest& a, const ::tokuly::school::v1::SetStudyRoomSubjectRequest& b);
inline bool operator!=(const ::tokuly::school::v1::SetStudyRoomSubjectRequest& a, const ::tokuly::school::v1::SetStudyRoomSubjectRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SetStudyRoomSubjectResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SetStudyRoomSubjectResponse& out);
inline bool operator==(const ::tokuly::school::v1::SetStudyRoomSubjectResponse& a, const ::tokuly::school::v1::SetStudyRoomSubjectResponse& b);
inline bool operator!=(const ::tokuly::school::v1::SetStudyRoomSubjectResponse& a, const ::tokuly::school::v1::SetStudyRoomSubjectResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SkipStudyPhaseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SkipStudyPhaseRequest& out);
inline bool operator==(const ::tokuly::school::v1::SkipStudyPhaseRequest& a, const ::tokuly::school::v1::SkipStudyPhaseRequest& b);
inline bool operator!=(const ::tokuly::school::v1::SkipStudyPhaseRequest& a, const ::tokuly::school::v1::SkipStudyPhaseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SkipStudyPhaseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SkipStudyPhaseResponse& out);
inline bool operator==(const ::tokuly::school::v1::SkipStudyPhaseResponse& a, const ::tokuly::school::v1::SkipStudyPhaseResponse& b);
inline bool operator!=(const ::tokuly::school::v1::SkipStudyPhaseResponse& a, const ::tokuly::school::v1::SkipStudyPhaseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StartStudySessionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StartStudySessionRequest& out);
inline bool operator==(const ::tokuly::school::v1::StartStudySessionRequest& a, const ::tokuly::school::v1::StartStudySessionRequest& b);
inline bool operator!=(const ::tokuly::school::v1::StartStudySessionRequest& a, const ::tokuly::school::v1::StartStudySessionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StartStudySessionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StartStudySessionResponse& out);
inline bool operator==(const ::tokuly::school::v1::StartStudySessionResponse& a, const ::tokuly::school::v1::StartStudySessionResponse& b);
inline bool operator!=(const ::tokuly::school::v1::StartStudySessionResponse& a, const ::tokuly::school::v1::StartStudySessionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StopStudySessionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StopStudySessionRequest& out);
inline bool operator==(const ::tokuly::school::v1::StopStudySessionRequest& a, const ::tokuly::school::v1::StopStudySessionRequest& b);
inline bool operator!=(const ::tokuly::school::v1::StopStudySessionRequest& a, const ::tokuly::school::v1::StopStudySessionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StopStudySessionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StopStudySessionResponse& out);
inline bool operator==(const ::tokuly::school::v1::StopStudySessionResponse& a, const ::tokuly::school::v1::StopStudySessionResponse& b);
inline bool operator!=(const ::tokuly::school::v1::StopStudySessionResponse& a, const ::tokuly::school::v1::StopStudySessionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StudyCheer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StudyCheer& out);
inline bool operator==(const ::tokuly::school::v1::StudyCheer& a, const ::tokuly::school::v1::StudyCheer& b);
inline bool operator!=(const ::tokuly::school::v1::StudyCheer& a, const ::tokuly::school::v1::StudyCheer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StudyProgress& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StudyProgress& out);
inline bool operator==(const ::tokuly::school::v1::StudyProgress& a, const ::tokuly::school::v1::StudyProgress& b);
inline bool operator!=(const ::tokuly::school::v1::StudyProgress& a, const ::tokuly::school::v1::StudyProgress& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StudyRoom& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StudyRoom& out);
inline bool operator==(const ::tokuly::school::v1::StudyRoom& a, const ::tokuly::school::v1::StudyRoom& b);
inline bool operator!=(const ::tokuly::school::v1::StudyRoom& a, const ::tokuly::school::v1::StudyRoom& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StudySession& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StudySession& out);
inline bool operator==(const ::tokuly::school::v1::StudySession& a, const ::tokuly::school::v1::StudySession& b);
inline bool operator!=(const ::tokuly::school::v1::StudySession& a, const ::tokuly::school::v1::StudySession& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StudyingFriend& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StudyingFriend& out);
inline bool operator==(const ::tokuly::school::v1::StudyingFriend& a, const ::tokuly::school::v1::StudyingFriend& b);
inline bool operator!=(const ::tokuly::school::v1::StudyingFriend& a, const ::tokuly::school::v1::StudyingFriend& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::Subject& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::Subject& out);
inline bool operator==(const ::tokuly::school::v1::Subject& a, const ::tokuly::school::v1::Subject& b);
inline bool operator!=(const ::tokuly::school::v1::Subject& a, const ::tokuly::school::v1::Subject& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SubjectLabel& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SubjectLabel& out);
inline bool operator==(const ::tokuly::school::v1::SubjectLabel& a, const ::tokuly::school::v1::SubjectLabel& b);
inline bool operator!=(const ::tokuly::school::v1::SubjectLabel& a, const ::tokuly::school::v1::SubjectLabel& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SubjectTotal& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SubjectTotal& out);
inline bool operator==(const ::tokuly::school::v1::SubjectTotal& a, const ::tokuly::school::v1::SubjectTotal& b);
inline bool operator!=(const ::tokuly::school::v1::SubjectTotal& a, const ::tokuly::school::v1::SubjectTotal& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::Term& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::Term& out);
inline bool operator==(const ::tokuly::school::v1::Term& a, const ::tokuly::school::v1::Term& b);
inline bool operator!=(const ::tokuly::school::v1::Term& a, const ::tokuly::school::v1::Term& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::TimerSnapshot& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimerSnapshot& out);
inline bool operator==(const ::tokuly::school::v1::TimerSnapshot& a, const ::tokuly::school::v1::TimerSnapshot& b);
inline bool operator!=(const ::tokuly::school::v1::TimerSnapshot& a, const ::tokuly::school::v1::TimerSnapshot& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::TimetableChange& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimetableChange& out);
inline bool operator==(const ::tokuly::school::v1::TimetableChange& a, const ::tokuly::school::v1::TimetableChange& b);
inline bool operator!=(const ::tokuly::school::v1::TimetableChange& a, const ::tokuly::school::v1::TimetableChange& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::TimetableDay& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimetableDay& out);
inline bool operator==(const ::tokuly::school::v1::TimetableDay& a, const ::tokuly::school::v1::TimetableDay& b);
inline bool operator!=(const ::tokuly::school::v1::TimetableDay& a, const ::tokuly::school::v1::TimetableDay& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::TimetableEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimetableEntry& out);
inline bool operator==(const ::tokuly::school::v1::TimetableEntry& a, const ::tokuly::school::v1::TimetableEntry& b);
inline bool operator!=(const ::tokuly::school::v1::TimetableEntry& a, const ::tokuly::school::v1::TimetableEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::TimetableEntryInput& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimetableEntryInput& out);
inline bool operator==(const ::tokuly::school::v1::TimetableEntryInput& a, const ::tokuly::school::v1::TimetableEntryInput& b);
inline bool operator!=(const ::tokuly::school::v1::TimetableEntryInput& a, const ::tokuly::school::v1::TimetableEntryInput& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UninviteFromStudyRoomRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UninviteFromStudyRoomRequest& out);
inline bool operator==(const ::tokuly::school::v1::UninviteFromStudyRoomRequest& a, const ::tokuly::school::v1::UninviteFromStudyRoomRequest& b);
inline bool operator!=(const ::tokuly::school::v1::UninviteFromStudyRoomRequest& a, const ::tokuly::school::v1::UninviteFromStudyRoomRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UninviteFromStudyRoomResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UninviteFromStudyRoomResponse& out);
inline bool operator==(const ::tokuly::school::v1::UninviteFromStudyRoomResponse& a, const ::tokuly::school::v1::UninviteFromStudyRoomResponse& b);
inline bool operator!=(const ::tokuly::school::v1::UninviteFromStudyRoomResponse& a, const ::tokuly::school::v1::UninviteFromStudyRoomResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateAssignmentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateAssignmentRequest& out);
inline bool operator==(const ::tokuly::school::v1::UpdateAssignmentRequest& a, const ::tokuly::school::v1::UpdateAssignmentRequest& b);
inline bool operator!=(const ::tokuly::school::v1::UpdateAssignmentRequest& a, const ::tokuly::school::v1::UpdateAssignmentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateAssignmentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateAssignmentResponse& out);
inline bool operator==(const ::tokuly::school::v1::UpdateAssignmentResponse& a, const ::tokuly::school::v1::UpdateAssignmentResponse& b);
inline bool operator!=(const ::tokuly::school::v1::UpdateAssignmentResponse& a, const ::tokuly::school::v1::UpdateAssignmentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateExamRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateExamRequest& out);
inline bool operator==(const ::tokuly::school::v1::UpdateExamRequest& a, const ::tokuly::school::v1::UpdateExamRequest& b);
inline bool operator!=(const ::tokuly::school::v1::UpdateExamRequest& a, const ::tokuly::school::v1::UpdateExamRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateExamResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateExamResponse& out);
inline bool operator==(const ::tokuly::school::v1::UpdateExamResponse& a, const ::tokuly::school::v1::UpdateExamResponse& b);
inline bool operator!=(const ::tokuly::school::v1::UpdateExamResponse& a, const ::tokuly::school::v1::UpdateExamResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateSchoolSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateSchoolSettingsRequest& out);
inline bool operator==(const ::tokuly::school::v1::UpdateSchoolSettingsRequest& a, const ::tokuly::school::v1::UpdateSchoolSettingsRequest& b);
inline bool operator!=(const ::tokuly::school::v1::UpdateSchoolSettingsRequest& a, const ::tokuly::school::v1::UpdateSchoolSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateSchoolSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateSchoolSettingsResponse& out);
inline bool operator==(const ::tokuly::school::v1::UpdateSchoolSettingsResponse& a, const ::tokuly::school::v1::UpdateSchoolSettingsResponse& b);
inline bool operator!=(const ::tokuly::school::v1::UpdateSchoolSettingsResponse& a, const ::tokuly::school::v1::UpdateSchoolSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateStudyRoomRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateStudyRoomRequest& out);
inline bool operator==(const ::tokuly::school::v1::UpdateStudyRoomRequest& a, const ::tokuly::school::v1::UpdateStudyRoomRequest& b);
inline bool operator!=(const ::tokuly::school::v1::UpdateStudyRoomRequest& a, const ::tokuly::school::v1::UpdateStudyRoomRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateStudyRoomResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateStudyRoomResponse& out);
inline bool operator==(const ::tokuly::school::v1::UpdateStudyRoomResponse& a, const ::tokuly::school::v1::UpdateStudyRoomResponse& b);
inline bool operator!=(const ::tokuly::school::v1::UpdateStudyRoomResponse& a, const ::tokuly::school::v1::UpdateStudyRoomResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateStudySessionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateStudySessionRequest& out);
inline bool operator==(const ::tokuly::school::v1::UpdateStudySessionRequest& a, const ::tokuly::school::v1::UpdateStudySessionRequest& b);
inline bool operator!=(const ::tokuly::school::v1::UpdateStudySessionRequest& a, const ::tokuly::school::v1::UpdateStudySessionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateStudySessionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateStudySessionResponse& out);
inline bool operator==(const ::tokuly::school::v1::UpdateStudySessionResponse& a, const ::tokuly::school::v1::UpdateStudySessionResponse& b);
inline bool operator!=(const ::tokuly::school::v1::UpdateStudySessionResponse& a, const ::tokuly::school::v1::UpdateStudySessionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateSubjectRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateSubjectRequest& out);
inline bool operator==(const ::tokuly::school::v1::UpdateSubjectRequest& a, const ::tokuly::school::v1::UpdateSubjectRequest& b);
inline bool operator!=(const ::tokuly::school::v1::UpdateSubjectRequest& a, const ::tokuly::school::v1::UpdateSubjectRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateSubjectResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateSubjectResponse& out);
inline bool operator==(const ::tokuly::school::v1::UpdateSubjectResponse& a, const ::tokuly::school::v1::UpdateSubjectResponse& b);
inline bool operator!=(const ::tokuly::school::v1::UpdateSubjectResponse& a, const ::tokuly::school::v1::UpdateSubjectResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateTermRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateTermRequest& out);
inline bool operator==(const ::tokuly::school::v1::UpdateTermRequest& a, const ::tokuly::school::v1::UpdateTermRequest& b);
inline bool operator!=(const ::tokuly::school::v1::UpdateTermRequest& a, const ::tokuly::school::v1::UpdateTermRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateTermResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateTermResponse& out);
inline bool operator==(const ::tokuly::school::v1::UpdateTermResponse& a, const ::tokuly::school::v1::UpdateTermResponse& b);
inline bool operator!=(const ::tokuly::school::v1::UpdateTermResponse& a, const ::tokuly::school::v1::UpdateTermResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UserIdList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UserIdList& out);
inline bool operator==(const ::tokuly::school::v1::UserIdList& a, const ::tokuly::school::v1::UserIdList& b);
inline bool operator!=(const ::tokuly::school::v1::UserIdList& a, const ::tokuly::school::v1::UserIdList& b);

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::AssignmentFilter value) {
  switch (value) {
    case ::tokuly::school::v1::AssignmentFilter::ASSIGNMENT_FILTER_UNSPECIFIED: return ::tokuly::Json("ASSIGNMENT_FILTER_UNSPECIFIED");
    case ::tokuly::school::v1::AssignmentFilter::ASSIGNMENT_FILTER_OPEN: return ::tokuly::Json("ASSIGNMENT_FILTER_OPEN");
    case ::tokuly::school::v1::AssignmentFilter::ASSIGNMENT_FILTER_DONE: return ::tokuly::Json("ASSIGNMENT_FILTER_DONE");
    case ::tokuly::school::v1::AssignmentFilter::ASSIGNMENT_FILTER_ALL: return ::tokuly::Json("ASSIGNMENT_FILTER_ALL");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::AssignmentFilter& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ASSIGNMENT_FILTER_UNSPECIFIED") { out = ::tokuly::school::v1::AssignmentFilter::ASSIGNMENT_FILTER_UNSPECIFIED; return; }
    if (name == "ASSIGNMENT_FILTER_OPEN") { out = ::tokuly::school::v1::AssignmentFilter::ASSIGNMENT_FILTER_OPEN; return; }
    if (name == "ASSIGNMENT_FILTER_DONE") { out = ::tokuly::school::v1::AssignmentFilter::ASSIGNMENT_FILTER_DONE; return; }
    if (name == "ASSIGNMENT_FILTER_ALL") { out = ::tokuly::school::v1::AssignmentFilter::ASSIGNMENT_FILTER_ALL; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::AssignmentFilter>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::AssignmentUrgency value) {
  switch (value) {
    case ::tokuly::school::v1::AssignmentUrgency::ASSIGNMENT_URGENCY_UNSPECIFIED: return ::tokuly::Json("ASSIGNMENT_URGENCY_UNSPECIFIED");
    case ::tokuly::school::v1::AssignmentUrgency::ASSIGNMENT_URGENCY_OVERDUE: return ::tokuly::Json("ASSIGNMENT_URGENCY_OVERDUE");
    case ::tokuly::school::v1::AssignmentUrgency::ASSIGNMENT_URGENCY_TODAY: return ::tokuly::Json("ASSIGNMENT_URGENCY_TODAY");
    case ::tokuly::school::v1::AssignmentUrgency::ASSIGNMENT_URGENCY_TOMORROW: return ::tokuly::Json("ASSIGNMENT_URGENCY_TOMORROW");
    case ::tokuly::school::v1::AssignmentUrgency::ASSIGNMENT_URGENCY_THIS_WEEK: return ::tokuly::Json("ASSIGNMENT_URGENCY_THIS_WEEK");
    case ::tokuly::school::v1::AssignmentUrgency::ASSIGNMENT_URGENCY_LATER: return ::tokuly::Json("ASSIGNMENT_URGENCY_LATER");
    case ::tokuly::school::v1::AssignmentUrgency::ASSIGNMENT_URGENCY_DONE: return ::tokuly::Json("ASSIGNMENT_URGENCY_DONE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::AssignmentUrgency& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ASSIGNMENT_URGENCY_UNSPECIFIED") { out = ::tokuly::school::v1::AssignmentUrgency::ASSIGNMENT_URGENCY_UNSPECIFIED; return; }
    if (name == "ASSIGNMENT_URGENCY_OVERDUE") { out = ::tokuly::school::v1::AssignmentUrgency::ASSIGNMENT_URGENCY_OVERDUE; return; }
    if (name == "ASSIGNMENT_URGENCY_TODAY") { out = ::tokuly::school::v1::AssignmentUrgency::ASSIGNMENT_URGENCY_TODAY; return; }
    if (name == "ASSIGNMENT_URGENCY_TOMORROW") { out = ::tokuly::school::v1::AssignmentUrgency::ASSIGNMENT_URGENCY_TOMORROW; return; }
    if (name == "ASSIGNMENT_URGENCY_THIS_WEEK") { out = ::tokuly::school::v1::AssignmentUrgency::ASSIGNMENT_URGENCY_THIS_WEEK; return; }
    if (name == "ASSIGNMENT_URGENCY_LATER") { out = ::tokuly::school::v1::AssignmentUrgency::ASSIGNMENT_URGENCY_LATER; return; }
    if (name == "ASSIGNMENT_URGENCY_DONE") { out = ::tokuly::school::v1::AssignmentUrgency::ASSIGNMENT_URGENCY_DONE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::AssignmentUrgency>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::ChangeKind value) {
  switch (value) {
    case ::tokuly::school::v1::ChangeKind::CHANGE_KIND_UNSPECIFIED: return ::tokuly::Json("CHANGE_KIND_UNSPECIFIED");
    case ::tokuly::school::v1::ChangeKind::CHANGE_KIND_CANCELLED: return ::tokuly::Json("CHANGE_KIND_CANCELLED");
    case ::tokuly::school::v1::ChangeKind::CHANGE_KIND_MOVED: return ::tokuly::Json("CHANGE_KIND_MOVED");
    case ::tokuly::school::v1::ChangeKind::CHANGE_KIND_REPLACED: return ::tokuly::Json("CHANGE_KIND_REPLACED");
    case ::tokuly::school::v1::ChangeKind::CHANGE_KIND_EXTRA: return ::tokuly::Json("CHANGE_KIND_EXTRA");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ChangeKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CHANGE_KIND_UNSPECIFIED") { out = ::tokuly::school::v1::ChangeKind::CHANGE_KIND_UNSPECIFIED; return; }
    if (name == "CHANGE_KIND_CANCELLED") { out = ::tokuly::school::v1::ChangeKind::CHANGE_KIND_CANCELLED; return; }
    if (name == "CHANGE_KIND_MOVED") { out = ::tokuly::school::v1::ChangeKind::CHANGE_KIND_MOVED; return; }
    if (name == "CHANGE_KIND_REPLACED") { out = ::tokuly::school::v1::ChangeKind::CHANGE_KIND_REPLACED; return; }
    if (name == "CHANGE_KIND_EXTRA") { out = ::tokuly::school::v1::ChangeKind::CHANGE_KIND_EXTRA; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::ChangeKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::ClassStatus value) {
  switch (value) {
    case ::tokuly::school::v1::ClassStatus::CLASS_STATUS_UNSPECIFIED: return ::tokuly::Json("CLASS_STATUS_UNSPECIFIED");
    case ::tokuly::school::v1::ClassStatus::CLASS_STATUS_SCHEDULED: return ::tokuly::Json("CLASS_STATUS_SCHEDULED");
    case ::tokuly::school::v1::ClassStatus::CLASS_STATUS_CANCELLED: return ::tokuly::Json("CLASS_STATUS_CANCELLED");
    case ::tokuly::school::v1::ClassStatus::CLASS_STATUS_REPLACED: return ::tokuly::Json("CLASS_STATUS_REPLACED");
    case ::tokuly::school::v1::ClassStatus::CLASS_STATUS_EXTRA: return ::tokuly::Json("CLASS_STATUS_EXTRA");
    case ::tokuly::school::v1::ClassStatus::CLASS_STATUS_MOVED_AWAY: return ::tokuly::Json("CLASS_STATUS_MOVED_AWAY");
    case ::tokuly::school::v1::ClassStatus::CLASS_STATUS_MOVED_HERE: return ::tokuly::Json("CLASS_STATUS_MOVED_HERE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ClassStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CLASS_STATUS_UNSPECIFIED") { out = ::tokuly::school::v1::ClassStatus::CLASS_STATUS_UNSPECIFIED; return; }
    if (name == "CLASS_STATUS_SCHEDULED") { out = ::tokuly::school::v1::ClassStatus::CLASS_STATUS_SCHEDULED; return; }
    if (name == "CLASS_STATUS_CANCELLED") { out = ::tokuly::school::v1::ClassStatus::CLASS_STATUS_CANCELLED; return; }
    if (name == "CLASS_STATUS_REPLACED") { out = ::tokuly::school::v1::ClassStatus::CLASS_STATUS_REPLACED; return; }
    if (name == "CLASS_STATUS_EXTRA") { out = ::tokuly::school::v1::ClassStatus::CLASS_STATUS_EXTRA; return; }
    if (name == "CLASS_STATUS_MOVED_AWAY") { out = ::tokuly::school::v1::ClassStatus::CLASS_STATUS_MOVED_AWAY; return; }
    if (name == "CLASS_STATUS_MOVED_HERE") { out = ::tokuly::school::v1::ClassStatus::CLASS_STATUS_MOVED_HERE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::ClassStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::DayKind value) {
  switch (value) {
    case ::tokuly::school::v1::DayKind::DAY_KIND_UNSPECIFIED: return ::tokuly::Json("DAY_KIND_UNSPECIFIED");
    case ::tokuly::school::v1::DayKind::DAY_KIND_SCHOOL_DAY: return ::tokuly::Json("DAY_KIND_SCHOOL_DAY");
    case ::tokuly::school::v1::DayKind::DAY_KIND_DAY_OFF: return ::tokuly::Json("DAY_KIND_DAY_OFF");
    case ::tokuly::school::v1::DayKind::DAY_KIND_HOLIDAY: return ::tokuly::Json("DAY_KIND_HOLIDAY");
    case ::tokuly::school::v1::DayKind::DAY_KIND_OUT_OF_TERM: return ::tokuly::Json("DAY_KIND_OUT_OF_TERM");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DayKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "DAY_KIND_UNSPECIFIED") { out = ::tokuly::school::v1::DayKind::DAY_KIND_UNSPECIFIED; return; }
    if (name == "DAY_KIND_SCHOOL_DAY") { out = ::tokuly::school::v1::DayKind::DAY_KIND_SCHOOL_DAY; return; }
    if (name == "DAY_KIND_DAY_OFF") { out = ::tokuly::school::v1::DayKind::DAY_KIND_DAY_OFF; return; }
    if (name == "DAY_KIND_HOLIDAY") { out = ::tokuly::school::v1::DayKind::DAY_KIND_HOLIDAY; return; }
    if (name == "DAY_KIND_OUT_OF_TERM") { out = ::tokuly::school::v1::DayKind::DAY_KIND_OUT_OF_TERM; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::DayKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::DayOverrideKind value) {
  switch (value) {
    case ::tokuly::school::v1::DayOverrideKind::DAY_OVERRIDE_KIND_UNSPECIFIED: return ::tokuly::Json("DAY_OVERRIDE_KIND_UNSPECIFIED");
    case ::tokuly::school::v1::DayOverrideKind::DAY_OVERRIDE_KIND_HOLIDAY: return ::tokuly::Json("DAY_OVERRIDE_KIND_HOLIDAY");
    case ::tokuly::school::v1::DayOverrideKind::DAY_OVERRIDE_KIND_CLASS_DAY: return ::tokuly::Json("DAY_OVERRIDE_KIND_CLASS_DAY");
    case ::tokuly::school::v1::DayOverrideKind::DAY_OVERRIDE_KIND_WEEK_PATTERN: return ::tokuly::Json("DAY_OVERRIDE_KIND_WEEK_PATTERN");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DayOverrideKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "DAY_OVERRIDE_KIND_UNSPECIFIED") { out = ::tokuly::school::v1::DayOverrideKind::DAY_OVERRIDE_KIND_UNSPECIFIED; return; }
    if (name == "DAY_OVERRIDE_KIND_HOLIDAY") { out = ::tokuly::school::v1::DayOverrideKind::DAY_OVERRIDE_KIND_HOLIDAY; return; }
    if (name == "DAY_OVERRIDE_KIND_CLASS_DAY") { out = ::tokuly::school::v1::DayOverrideKind::DAY_OVERRIDE_KIND_CLASS_DAY; return; }
    if (name == "DAY_OVERRIDE_KIND_WEEK_PATTERN") { out = ::tokuly::school::v1::DayOverrideKind::DAY_OVERRIDE_KIND_WEEK_PATTERN; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::DayOverrideKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::ExamStatus value) {
  switch (value) {
    case ::tokuly::school::v1::ExamStatus::EXAM_STATUS_UNSPECIFIED: return ::tokuly::Json("EXAM_STATUS_UNSPECIFIED");
    case ::tokuly::school::v1::ExamStatus::EXAM_STATUS_UPCOMING: return ::tokuly::Json("EXAM_STATUS_UPCOMING");
    case ::tokuly::school::v1::ExamStatus::EXAM_STATUS_ONGOING: return ::tokuly::Json("EXAM_STATUS_ONGOING");
    case ::tokuly::school::v1::ExamStatus::EXAM_STATUS_FINISHED: return ::tokuly::Json("EXAM_STATUS_FINISHED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ExamStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "EXAM_STATUS_UNSPECIFIED") { out = ::tokuly::school::v1::ExamStatus::EXAM_STATUS_UNSPECIFIED; return; }
    if (name == "EXAM_STATUS_UPCOMING") { out = ::tokuly::school::v1::ExamStatus::EXAM_STATUS_UPCOMING; return; }
    if (name == "EXAM_STATUS_ONGOING") { out = ::tokuly::school::v1::ExamStatus::EXAM_STATUS_ONGOING; return; }
    if (name == "EXAM_STATUS_FINISHED") { out = ::tokuly::school::v1::ExamStatus::EXAM_STATUS_FINISHED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::ExamStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::LayoutPreset value) {
  switch (value) {
    case ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_UNSPECIFIED: return ::tokuly::Json("LAYOUT_PRESET_UNSPECIFIED");
    case ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_CUSTOM: return ::tokuly::Json("LAYOUT_PRESET_CUSTOM");
    case ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_HIGH_SCHOOL_6: return ::tokuly::Json("LAYOUT_PRESET_HIGH_SCHOOL_6");
    case ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_HIGH_SCHOOL_7: return ::tokuly::Json("LAYOUT_PRESET_HIGH_SCHOOL_7");
    case ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_HIGH_SCHOOL_7_SHORT: return ::tokuly::Json("LAYOUT_PRESET_HIGH_SCHOOL_7_SHORT");
    case ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_UNIVERSITY_90: return ::tokuly::Json("LAYOUT_PRESET_UNIVERSITY_90");
    case ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_UNIVERSITY_100: return ::tokuly::Json("LAYOUT_PRESET_UNIVERSITY_100");
    case ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_UNIVERSITY_105: return ::tokuly::Json("LAYOUT_PRESET_UNIVERSITY_105");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::LayoutPreset& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "LAYOUT_PRESET_UNSPECIFIED") { out = ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_UNSPECIFIED; return; }
    if (name == "LAYOUT_PRESET_CUSTOM") { out = ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_CUSTOM; return; }
    if (name == "LAYOUT_PRESET_HIGH_SCHOOL_6") { out = ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_HIGH_SCHOOL_6; return; }
    if (name == "LAYOUT_PRESET_HIGH_SCHOOL_7") { out = ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_HIGH_SCHOOL_7; return; }
    if (name == "LAYOUT_PRESET_HIGH_SCHOOL_7_SHORT") { out = ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_HIGH_SCHOOL_7_SHORT; return; }
    if (name == "LAYOUT_PRESET_UNIVERSITY_90") { out = ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_UNIVERSITY_90; return; }
    if (name == "LAYOUT_PRESET_UNIVERSITY_100") { out = ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_UNIVERSITY_100; return; }
    if (name == "LAYOUT_PRESET_UNIVERSITY_105") { out = ::tokuly::school::v1::LayoutPreset::LAYOUT_PRESET_UNIVERSITY_105; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::LayoutPreset>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::RoomAudience value) {
  switch (value) {
    case ::tokuly::school::v1::RoomAudience::ROOM_AUDIENCE_UNSPECIFIED: return ::tokuly::Json("ROOM_AUDIENCE_UNSPECIFIED");
    case ::tokuly::school::v1::RoomAudience::ROOM_AUDIENCE_PUBLIC: return ::tokuly::Json("ROOM_AUDIENCE_PUBLIC");
    case ::tokuly::school::v1::RoomAudience::ROOM_AUDIENCE_FRIENDS: return ::tokuly::Json("ROOM_AUDIENCE_FRIENDS");
    case ::tokuly::school::v1::RoomAudience::ROOM_AUDIENCE_INVITED: return ::tokuly::Json("ROOM_AUDIENCE_INVITED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomAudience& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ROOM_AUDIENCE_UNSPECIFIED") { out = ::tokuly::school::v1::RoomAudience::ROOM_AUDIENCE_UNSPECIFIED; return; }
    if (name == "ROOM_AUDIENCE_PUBLIC") { out = ::tokuly::school::v1::RoomAudience::ROOM_AUDIENCE_PUBLIC; return; }
    if (name == "ROOM_AUDIENCE_FRIENDS") { out = ::tokuly::school::v1::RoomAudience::ROOM_AUDIENCE_FRIENDS; return; }
    if (name == "ROOM_AUDIENCE_INVITED") { out = ::tokuly::school::v1::RoomAudience::ROOM_AUDIENCE_INVITED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::RoomAudience>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::RoomCloseReason value) {
  switch (value) {
    case ::tokuly::school::v1::RoomCloseReason::ROOM_CLOSE_REASON_UNSPECIFIED: return ::tokuly::Json("ROOM_CLOSE_REASON_UNSPECIFIED");
    case ::tokuly::school::v1::RoomCloseReason::ROOM_CLOSE_REASON_HOST: return ::tokuly::Json("ROOM_CLOSE_REASON_HOST");
    case ::tokuly::school::v1::RoomCloseReason::ROOM_CLOSE_REASON_EMPTY: return ::tokuly::Json("ROOM_CLOSE_REASON_EMPTY");
    case ::tokuly::school::v1::RoomCloseReason::ROOM_CLOSE_REASON_REMOVED: return ::tokuly::Json("ROOM_CLOSE_REASON_REMOVED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomCloseReason& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ROOM_CLOSE_REASON_UNSPECIFIED") { out = ::tokuly::school::v1::RoomCloseReason::ROOM_CLOSE_REASON_UNSPECIFIED; return; }
    if (name == "ROOM_CLOSE_REASON_HOST") { out = ::tokuly::school::v1::RoomCloseReason::ROOM_CLOSE_REASON_HOST; return; }
    if (name == "ROOM_CLOSE_REASON_EMPTY") { out = ::tokuly::school::v1::RoomCloseReason::ROOM_CLOSE_REASON_EMPTY; return; }
    if (name == "ROOM_CLOSE_REASON_REMOVED") { out = ::tokuly::school::v1::RoomCloseReason::ROOM_CLOSE_REASON_REMOVED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::RoomCloseReason>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::RoomLeaveReason value) {
  switch (value) {
    case ::tokuly::school::v1::RoomLeaveReason::ROOM_LEAVE_REASON_UNSPECIFIED: return ::tokuly::Json("ROOM_LEAVE_REASON_UNSPECIFIED");
    case ::tokuly::school::v1::RoomLeaveReason::ROOM_LEAVE_REASON_LEFT: return ::tokuly::Json("ROOM_LEAVE_REASON_LEFT");
    case ::tokuly::school::v1::RoomLeaveReason::ROOM_LEAVE_REASON_IDLE: return ::tokuly::Json("ROOM_LEAVE_REASON_IDLE");
    case ::tokuly::school::v1::RoomLeaveReason::ROOM_LEAVE_REASON_REMOVED: return ::tokuly::Json("ROOM_LEAVE_REASON_REMOVED");
    case ::tokuly::school::v1::RoomLeaveReason::ROOM_LEAVE_REASON_CLOSED: return ::tokuly::Json("ROOM_LEAVE_REASON_CLOSED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomLeaveReason& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ROOM_LEAVE_REASON_UNSPECIFIED") { out = ::tokuly::school::v1::RoomLeaveReason::ROOM_LEAVE_REASON_UNSPECIFIED; return; }
    if (name == "ROOM_LEAVE_REASON_LEFT") { out = ::tokuly::school::v1::RoomLeaveReason::ROOM_LEAVE_REASON_LEFT; return; }
    if (name == "ROOM_LEAVE_REASON_IDLE") { out = ::tokuly::school::v1::RoomLeaveReason::ROOM_LEAVE_REASON_IDLE; return; }
    if (name == "ROOM_LEAVE_REASON_REMOVED") { out = ::tokuly::school::v1::RoomLeaveReason::ROOM_LEAVE_REASON_REMOVED; return; }
    if (name == "ROOM_LEAVE_REASON_CLOSED") { out = ::tokuly::school::v1::RoomLeaveReason::ROOM_LEAVE_REASON_CLOSED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::RoomLeaveReason>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::RoomReaction value) {
  switch (value) {
    case ::tokuly::school::v1::RoomReaction::ROOM_REACTION_UNSPECIFIED: return ::tokuly::Json("ROOM_REACTION_UNSPECIFIED");
    case ::tokuly::school::v1::RoomReaction::ROOM_REACTION_CHEER: return ::tokuly::Json("ROOM_REACTION_CHEER");
    case ::tokuly::school::v1::RoomReaction::ROOM_REACTION_CLAP: return ::tokuly::Json("ROOM_REACTION_CLAP");
    case ::tokuly::school::v1::RoomReaction::ROOM_REACTION_FIRE: return ::tokuly::Json("ROOM_REACTION_FIRE");
    case ::tokuly::school::v1::RoomReaction::ROOM_REACTION_COFFEE: return ::tokuly::Json("ROOM_REACTION_COFFEE");
    case ::tokuly::school::v1::RoomReaction::ROOM_REACTION_WAVE: return ::tokuly::Json("ROOM_REACTION_WAVE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomReaction& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ROOM_REACTION_UNSPECIFIED") { out = ::tokuly::school::v1::RoomReaction::ROOM_REACTION_UNSPECIFIED; return; }
    if (name == "ROOM_REACTION_CHEER") { out = ::tokuly::school::v1::RoomReaction::ROOM_REACTION_CHEER; return; }
    if (name == "ROOM_REACTION_CLAP") { out = ::tokuly::school::v1::RoomReaction::ROOM_REACTION_CLAP; return; }
    if (name == "ROOM_REACTION_FIRE") { out = ::tokuly::school::v1::RoomReaction::ROOM_REACTION_FIRE; return; }
    if (name == "ROOM_REACTION_COFFEE") { out = ::tokuly::school::v1::RoomReaction::ROOM_REACTION_COFFEE; return; }
    if (name == "ROOM_REACTION_WAVE") { out = ::tokuly::school::v1::RoomReaction::ROOM_REACTION_WAVE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::RoomReaction>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::RoomScope value) {
  switch (value) {
    case ::tokuly::school::v1::RoomScope::ROOM_SCOPE_UNSPECIFIED: return ::tokuly::Json("ROOM_SCOPE_UNSPECIFIED");
    case ::tokuly::school::v1::RoomScope::ROOM_SCOPE_PUBLIC: return ::tokuly::Json("ROOM_SCOPE_PUBLIC");
    case ::tokuly::school::v1::RoomScope::ROOM_SCOPE_FRIENDS: return ::tokuly::Json("ROOM_SCOPE_FRIENDS");
    case ::tokuly::school::v1::RoomScope::ROOM_SCOPE_MINE: return ::tokuly::Json("ROOM_SCOPE_MINE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomScope& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ROOM_SCOPE_UNSPECIFIED") { out = ::tokuly::school::v1::RoomScope::ROOM_SCOPE_UNSPECIFIED; return; }
    if (name == "ROOM_SCOPE_PUBLIC") { out = ::tokuly::school::v1::RoomScope::ROOM_SCOPE_PUBLIC; return; }
    if (name == "ROOM_SCOPE_FRIENDS") { out = ::tokuly::school::v1::RoomScope::ROOM_SCOPE_FRIENDS; return; }
    if (name == "ROOM_SCOPE_MINE") { out = ::tokuly::school::v1::RoomScope::ROOM_SCOPE_MINE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::RoomScope>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::SessionSource value) {
  switch (value) {
    case ::tokuly::school::v1::SessionSource::SESSION_SOURCE_UNSPECIFIED: return ::tokuly::Json("SESSION_SOURCE_UNSPECIFIED");
    case ::tokuly::school::v1::SessionSource::SESSION_SOURCE_TIMER: return ::tokuly::Json("SESSION_SOURCE_TIMER");
    case ::tokuly::school::v1::SessionSource::SESSION_SOURCE_ROOM: return ::tokuly::Json("SESSION_SOURCE_ROOM");
    case ::tokuly::school::v1::SessionSource::SESSION_SOURCE_MANUAL: return ::tokuly::Json("SESSION_SOURCE_MANUAL");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SessionSource& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SESSION_SOURCE_UNSPECIFIED") { out = ::tokuly::school::v1::SessionSource::SESSION_SOURCE_UNSPECIFIED; return; }
    if (name == "SESSION_SOURCE_TIMER") { out = ::tokuly::school::v1::SessionSource::SESSION_SOURCE_TIMER; return; }
    if (name == "SESSION_SOURCE_ROOM") { out = ::tokuly::school::v1::SessionSource::SESSION_SOURCE_ROOM; return; }
    if (name == "SESSION_SOURCE_MANUAL") { out = ::tokuly::school::v1::SessionSource::SESSION_SOURCE_MANUAL; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::SessionSource>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::SessionState value) {
  switch (value) {
    case ::tokuly::school::v1::SessionState::SESSION_STATE_UNSPECIFIED: return ::tokuly::Json("SESSION_STATE_UNSPECIFIED");
    case ::tokuly::school::v1::SessionState::SESSION_STATE_RUNNING: return ::tokuly::Json("SESSION_STATE_RUNNING");
    case ::tokuly::school::v1::SessionState::SESSION_STATE_PAUSED: return ::tokuly::Json("SESSION_STATE_PAUSED");
    case ::tokuly::school::v1::SessionState::SESSION_STATE_ENDED: return ::tokuly::Json("SESSION_STATE_ENDED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SessionState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SESSION_STATE_UNSPECIFIED") { out = ::tokuly::school::v1::SessionState::SESSION_STATE_UNSPECIFIED; return; }
    if (name == "SESSION_STATE_RUNNING") { out = ::tokuly::school::v1::SessionState::SESSION_STATE_RUNNING; return; }
    if (name == "SESSION_STATE_PAUSED") { out = ::tokuly::school::v1::SessionState::SESSION_STATE_PAUSED; return; }
    if (name == "SESSION_STATE_ENDED") { out = ::tokuly::school::v1::SessionState::SESSION_STATE_ENDED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::SessionState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::StatsPeriod value) {
  switch (value) {
    case ::tokuly::school::v1::StatsPeriod::STATS_PERIOD_UNSPECIFIED: return ::tokuly::Json("STATS_PERIOD_UNSPECIFIED");
    case ::tokuly::school::v1::StatsPeriod::STATS_PERIOD_DAY: return ::tokuly::Json("STATS_PERIOD_DAY");
    case ::tokuly::school::v1::StatsPeriod::STATS_PERIOD_WEEK: return ::tokuly::Json("STATS_PERIOD_WEEK");
    case ::tokuly::school::v1::StatsPeriod::STATS_PERIOD_MONTH: return ::tokuly::Json("STATS_PERIOD_MONTH");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StatsPeriod& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "STATS_PERIOD_UNSPECIFIED") { out = ::tokuly::school::v1::StatsPeriod::STATS_PERIOD_UNSPECIFIED; return; }
    if (name == "STATS_PERIOD_DAY") { out = ::tokuly::school::v1::StatsPeriod::STATS_PERIOD_DAY; return; }
    if (name == "STATS_PERIOD_WEEK") { out = ::tokuly::school::v1::StatsPeriod::STATS_PERIOD_WEEK; return; }
    if (name == "STATS_PERIOD_MONTH") { out = ::tokuly::school::v1::StatsPeriod::STATS_PERIOD_MONTH; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::StatsPeriod>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::StudyMode value) {
  switch (value) {
    case ::tokuly::school::v1::StudyMode::STUDY_MODE_UNSPECIFIED: return ::tokuly::Json("STUDY_MODE_UNSPECIFIED");
    case ::tokuly::school::v1::StudyMode::STUDY_MODE_STOPWATCH: return ::tokuly::Json("STUDY_MODE_STOPWATCH");
    case ::tokuly::school::v1::StudyMode::STUDY_MODE_POMODORO: return ::tokuly::Json("STUDY_MODE_POMODORO");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StudyMode& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "STUDY_MODE_UNSPECIFIED") { out = ::tokuly::school::v1::StudyMode::STUDY_MODE_UNSPECIFIED; return; }
    if (name == "STUDY_MODE_STOPWATCH") { out = ::tokuly::school::v1::StudyMode::STUDY_MODE_STOPWATCH; return; }
    if (name == "STUDY_MODE_POMODORO") { out = ::tokuly::school::v1::StudyMode::STUDY_MODE_POMODORO; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::StudyMode>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::StudyVisibility value) {
  switch (value) {
    case ::tokuly::school::v1::StudyVisibility::STUDY_VISIBILITY_UNSPECIFIED: return ::tokuly::Json("STUDY_VISIBILITY_UNSPECIFIED");
    case ::tokuly::school::v1::StudyVisibility::STUDY_VISIBILITY_FRIENDS: return ::tokuly::Json("STUDY_VISIBILITY_FRIENDS");
    case ::tokuly::school::v1::StudyVisibility::STUDY_VISIBILITY_NOBODY: return ::tokuly::Json("STUDY_VISIBILITY_NOBODY");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StudyVisibility& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "STUDY_VISIBILITY_UNSPECIFIED") { out = ::tokuly::school::v1::StudyVisibility::STUDY_VISIBILITY_UNSPECIFIED; return; }
    if (name == "STUDY_VISIBILITY_FRIENDS") { out = ::tokuly::school::v1::StudyVisibility::STUDY_VISIBILITY_FRIENDS; return; }
    if (name == "STUDY_VISIBILITY_NOBODY") { out = ::tokuly::school::v1::StudyVisibility::STUDY_VISIBILITY_NOBODY; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::StudyVisibility>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::TimerAction value) {
  switch (value) {
    case ::tokuly::school::v1::TimerAction::TIMER_ACTION_UNSPECIFIED: return ::tokuly::Json("TIMER_ACTION_UNSPECIFIED");
    case ::tokuly::school::v1::TimerAction::TIMER_ACTION_START: return ::tokuly::Json("TIMER_ACTION_START");
    case ::tokuly::school::v1::TimerAction::TIMER_ACTION_PAUSE: return ::tokuly::Json("TIMER_ACTION_PAUSE");
    case ::tokuly::school::v1::TimerAction::TIMER_ACTION_RESUME: return ::tokuly::Json("TIMER_ACTION_RESUME");
    case ::tokuly::school::v1::TimerAction::TIMER_ACTION_SKIP: return ::tokuly::Json("TIMER_ACTION_SKIP");
    case ::tokuly::school::v1::TimerAction::TIMER_ACTION_RESET: return ::tokuly::Json("TIMER_ACTION_RESET");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimerAction& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "TIMER_ACTION_UNSPECIFIED") { out = ::tokuly::school::v1::TimerAction::TIMER_ACTION_UNSPECIFIED; return; }
    if (name == "TIMER_ACTION_START") { out = ::tokuly::school::v1::TimerAction::TIMER_ACTION_START; return; }
    if (name == "TIMER_ACTION_PAUSE") { out = ::tokuly::school::v1::TimerAction::TIMER_ACTION_PAUSE; return; }
    if (name == "TIMER_ACTION_RESUME") { out = ::tokuly::school::v1::TimerAction::TIMER_ACTION_RESUME; return; }
    if (name == "TIMER_ACTION_SKIP") { out = ::tokuly::school::v1::TimerAction::TIMER_ACTION_SKIP; return; }
    if (name == "TIMER_ACTION_RESET") { out = ::tokuly::school::v1::TimerAction::TIMER_ACTION_RESET; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::TimerAction>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::TimerPhase value) {
  switch (value) {
    case ::tokuly::school::v1::TimerPhase::TIMER_PHASE_UNSPECIFIED: return ::tokuly::Json("TIMER_PHASE_UNSPECIFIED");
    case ::tokuly::school::v1::TimerPhase::TIMER_PHASE_WORK: return ::tokuly::Json("TIMER_PHASE_WORK");
    case ::tokuly::school::v1::TimerPhase::TIMER_PHASE_BREAK: return ::tokuly::Json("TIMER_PHASE_BREAK");
    case ::tokuly::school::v1::TimerPhase::TIMER_PHASE_LONG_BREAK: return ::tokuly::Json("TIMER_PHASE_LONG_BREAK");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimerPhase& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "TIMER_PHASE_UNSPECIFIED") { out = ::tokuly::school::v1::TimerPhase::TIMER_PHASE_UNSPECIFIED; return; }
    if (name == "TIMER_PHASE_WORK") { out = ::tokuly::school::v1::TimerPhase::TIMER_PHASE_WORK; return; }
    if (name == "TIMER_PHASE_BREAK") { out = ::tokuly::school::v1::TimerPhase::TIMER_PHASE_BREAK; return; }
    if (name == "TIMER_PHASE_LONG_BREAK") { out = ::tokuly::school::v1::TimerPhase::TIMER_PHASE_LONG_BREAK; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::TimerPhase>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::TimerState value) {
  switch (value) {
    case ::tokuly::school::v1::TimerState::TIMER_STATE_UNSPECIFIED: return ::tokuly::Json("TIMER_STATE_UNSPECIFIED");
    case ::tokuly::school::v1::TimerState::TIMER_STATE_IDLE: return ::tokuly::Json("TIMER_STATE_IDLE");
    case ::tokuly::school::v1::TimerState::TIMER_STATE_RUNNING: return ::tokuly::Json("TIMER_STATE_RUNNING");
    case ::tokuly::school::v1::TimerState::TIMER_STATE_PAUSED: return ::tokuly::Json("TIMER_STATE_PAUSED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimerState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "TIMER_STATE_UNSPECIFIED") { out = ::tokuly::school::v1::TimerState::TIMER_STATE_UNSPECIFIED; return; }
    if (name == "TIMER_STATE_IDLE") { out = ::tokuly::school::v1::TimerState::TIMER_STATE_IDLE; return; }
    if (name == "TIMER_STATE_RUNNING") { out = ::tokuly::school::v1::TimerState::TIMER_STATE_RUNNING; return; }
    if (name == "TIMER_STATE_PAUSED") { out = ::tokuly::school::v1::TimerState::TIMER_STATE_PAUSED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::TimerState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::TimetableAudience value) {
  switch (value) {
    case ::tokuly::school::v1::TimetableAudience::TIMETABLE_AUDIENCE_UNSPECIFIED: return ::tokuly::Json("TIMETABLE_AUDIENCE_UNSPECIFIED");
    case ::tokuly::school::v1::TimetableAudience::TIMETABLE_AUDIENCE_NOBODY: return ::tokuly::Json("TIMETABLE_AUDIENCE_NOBODY");
    case ::tokuly::school::v1::TimetableAudience::TIMETABLE_AUDIENCE_CHOSEN: return ::tokuly::Json("TIMETABLE_AUDIENCE_CHOSEN");
    case ::tokuly::school::v1::TimetableAudience::TIMETABLE_AUDIENCE_FRIENDS: return ::tokuly::Json("TIMETABLE_AUDIENCE_FRIENDS");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimetableAudience& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "TIMETABLE_AUDIENCE_UNSPECIFIED") { out = ::tokuly::school::v1::TimetableAudience::TIMETABLE_AUDIENCE_UNSPECIFIED; return; }
    if (name == "TIMETABLE_AUDIENCE_NOBODY") { out = ::tokuly::school::v1::TimetableAudience::TIMETABLE_AUDIENCE_NOBODY; return; }
    if (name == "TIMETABLE_AUDIENCE_CHOSEN") { out = ::tokuly::school::v1::TimetableAudience::TIMETABLE_AUDIENCE_CHOSEN; return; }
    if (name == "TIMETABLE_AUDIENCE_FRIENDS") { out = ::tokuly::school::v1::TimetableAudience::TIMETABLE_AUDIENCE_FRIENDS; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::TimetableAudience>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::WeekPattern value) {
  switch (value) {
    case ::tokuly::school::v1::WeekPattern::WEEK_PATTERN_UNSPECIFIED: return ::tokuly::Json("WEEK_PATTERN_UNSPECIFIED");
    case ::tokuly::school::v1::WeekPattern::WEEK_PATTERN_EVERY: return ::tokuly::Json("WEEK_PATTERN_EVERY");
    case ::tokuly::school::v1::WeekPattern::WEEK_PATTERN_A: return ::tokuly::Json("WEEK_PATTERN_A");
    case ::tokuly::school::v1::WeekPattern::WEEK_PATTERN_B: return ::tokuly::Json("WEEK_PATTERN_B");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::WeekPattern& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "WEEK_PATTERN_UNSPECIFIED") { out = ::tokuly::school::v1::WeekPattern::WEEK_PATTERN_UNSPECIFIED; return; }
    if (name == "WEEK_PATTERN_EVERY") { out = ::tokuly::school::v1::WeekPattern::WEEK_PATTERN_EVERY; return; }
    if (name == "WEEK_PATTERN_A") { out = ::tokuly::school::v1::WeekPattern::WEEK_PATTERN_A; return; }
    if (name == "WEEK_PATTERN_B") { out = ::tokuly::school::v1::WeekPattern::WEEK_PATTERN_B; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::WeekPattern>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::school::v1::Weekday value) {
  switch (value) {
    case ::tokuly::school::v1::Weekday::WEEKDAY_UNSPECIFIED: return ::tokuly::Json("WEEKDAY_UNSPECIFIED");
    case ::tokuly::school::v1::Weekday::WEEKDAY_MONDAY: return ::tokuly::Json("WEEKDAY_MONDAY");
    case ::tokuly::school::v1::Weekday::WEEKDAY_TUESDAY: return ::tokuly::Json("WEEKDAY_TUESDAY");
    case ::tokuly::school::v1::Weekday::WEEKDAY_WEDNESDAY: return ::tokuly::Json("WEEKDAY_WEDNESDAY");
    case ::tokuly::school::v1::Weekday::WEEKDAY_THURSDAY: return ::tokuly::Json("WEEKDAY_THURSDAY");
    case ::tokuly::school::v1::Weekday::WEEKDAY_FRIDAY: return ::tokuly::Json("WEEKDAY_FRIDAY");
    case ::tokuly::school::v1::Weekday::WEEKDAY_SATURDAY: return ::tokuly::Json("WEEKDAY_SATURDAY");
    case ::tokuly::school::v1::Weekday::WEEKDAY_SUNDAY: return ::tokuly::Json("WEEKDAY_SUNDAY");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::Weekday& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "WEEKDAY_UNSPECIFIED") { out = ::tokuly::school::v1::Weekday::WEEKDAY_UNSPECIFIED; return; }
    if (name == "WEEKDAY_MONDAY") { out = ::tokuly::school::v1::Weekday::WEEKDAY_MONDAY; return; }
    if (name == "WEEKDAY_TUESDAY") { out = ::tokuly::school::v1::Weekday::WEEKDAY_TUESDAY; return; }
    if (name == "WEEKDAY_WEDNESDAY") { out = ::tokuly::school::v1::Weekday::WEEKDAY_WEDNESDAY; return; }
    if (name == "WEEKDAY_THURSDAY") { out = ::tokuly::school::v1::Weekday::WEEKDAY_THURSDAY; return; }
    if (name == "WEEKDAY_FRIDAY") { out = ::tokuly::school::v1::Weekday::WEEKDAY_FRIDAY; return; }
    if (name == "WEEKDAY_SATURDAY") { out = ::tokuly::school::v1::Weekday::WEEKDAY_SATURDAY; return; }
    if (name == "WEEKDAY_SUNDAY") { out = ::tokuly::school::v1::Weekday::WEEKDAY_SUNDAY; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::school::v1::Weekday>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::Assignment& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (value.due_at.seconds != 0 || value.due_at.nanos != 0) obj["dueAt"] = toJsonValue(value.due_at);
  if (value.done != 0) obj["done"] = toJsonValue(value.done);
  if (value.done_at.seconds != 0 || value.done_at.nanos != 0) obj["doneAt"] = toJsonValue(value.done_at);
  if (!value.memo.empty()) obj["memo"] = toJsonValue(value.memo);
  if (static_cast<int32_t>(value.urgency) != 0) obj["urgency"] = toJsonValue(value.urgency);
  if (value.remind != 0) obj["remind"] = toJsonValue(value.remind);
  if (value.timestamps) obj["timestamps"] = toJsonValue(*value.timestamps);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::Assignment& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("dueAt")) fromJsonValue(json["dueAt"], out.due_at);
  if (json.contains("done")) fromJsonValue(json["done"], out.done);
  if (json.contains("doneAt")) fromJsonValue(json["doneAt"], out.done_at);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
  if (json.contains("urgency")) fromJsonValue(json["urgency"], out.urgency);
  if (json.contains("remind")) fromJsonValue(json["remind"], out.remind);
  if (json.contains("timestamps")) fromJsonValue(json["timestamps"], out.timestamps);
}
inline bool operator==(const ::tokuly::school::v1::Assignment& a, const ::tokuly::school::v1::Assignment& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::Assignment& a, const ::tokuly::school::v1::Assignment& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CheerStudyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CheerStudyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::school::v1::CheerStudyRequest& a, const ::tokuly::school::v1::CheerStudyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CheerStudyRequest& a, const ::tokuly::school::v1::CheerStudyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CheerStudyResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.cheer) obj["cheer"] = toJsonValue(*value.cheer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CheerStudyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("cheer")) fromJsonValue(json["cheer"], out.cheer);
}
inline bool operator==(const ::tokuly::school::v1::CheerStudyResponse& a, const ::tokuly::school::v1::CheerStudyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CheerStudyResponse& a, const ::tokuly::school::v1::CheerStudyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ClassNow& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.current) obj["current"] = toJsonValue(*value.current);
  if (value.next) obj["next"] = toJsonValue(*value.next);
  if (value.server_time.seconds != 0 || value.server_time.nanos != 0) obj["serverTime"] = toJsonValue(value.server_time);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ClassNow& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("current")) fromJsonValue(json["current"], out.current);
  if (json.contains("next")) fromJsonValue(json["next"], out.next);
  if (json.contains("serverTime")) fromJsonValue(json["serverTime"], out.server_time);
}
inline bool operator==(const ::tokuly::school::v1::ClassNow& a, const ::tokuly::school::v1::ClassNow& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ClassNow& a, const ::tokuly::school::v1::ClassNow& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CloseStudyRoomRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.room_id.empty()) obj["roomId"] = toJsonValue(value.room_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CloseStudyRoomRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("roomId")) fromJsonValue(json["roomId"], out.room_id);
}
inline bool operator==(const ::tokuly::school::v1::CloseStudyRoomRequest& a, const ::tokuly::school::v1::CloseStudyRoomRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CloseStudyRoomRequest& a, const ::tokuly::school::v1::CloseStudyRoomRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CloseStudyRoomResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CloseStudyRoomResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::CloseStudyRoomResponse& a, const ::tokuly::school::v1::CloseStudyRoomResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CloseStudyRoomResponse& a, const ::tokuly::school::v1::CloseStudyRoomResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ControlStudyRoomTimerRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.room_id.empty()) obj["roomId"] = toJsonValue(value.room_id);
  if (static_cast<int32_t>(value.action) != 0) obj["action"] = toJsonValue(value.action);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ControlStudyRoomTimerRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("roomId")) fromJsonValue(json["roomId"], out.room_id);
  if (json.contains("action")) fromJsonValue(json["action"], out.action);
}
inline bool operator==(const ::tokuly::school::v1::ControlStudyRoomTimerRequest& a, const ::tokuly::school::v1::ControlStudyRoomTimerRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ControlStudyRoomTimerRequest& a, const ::tokuly::school::v1::ControlStudyRoomTimerRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ControlStudyRoomTimerResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.timer) obj["timer"] = toJsonValue(*value.timer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ControlStudyRoomTimerResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("timer")) fromJsonValue(json["timer"], out.timer);
}
inline bool operator==(const ::tokuly::school::v1::ControlStudyRoomTimerResponse& a, const ::tokuly::school::v1::ControlStudyRoomTimerResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ControlStudyRoomTimerResponse& a, const ::tokuly::school::v1::ControlStudyRoomTimerResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CopyFriendTimetableRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.term_id.empty()) obj["termId"] = toJsonValue(value.term_id);
  if (!value.target_term_id.empty()) obj["targetTermId"] = toJsonValue(value.target_term_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.overwrite != 0) obj["overwrite"] = toJsonValue(value.overwrite);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CopyFriendTimetableRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("termId")) fromJsonValue(json["termId"], out.term_id);
  if (json.contains("targetTermId")) fromJsonValue(json["targetTermId"], out.target_term_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("overwrite")) fromJsonValue(json["overwrite"], out.overwrite);
}
inline bool operator==(const ::tokuly::school::v1::CopyFriendTimetableRequest& a, const ::tokuly::school::v1::CopyFriendTimetableRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CopyFriendTimetableRequest& a, const ::tokuly::school::v1::CopyFriendTimetableRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CopyFriendTimetableResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.term) obj["term"] = toJsonValue(*value.term);
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.copied_entry_count != 0) obj["copiedEntryCount"] = toJsonValue(value.copied_entry_count);
  if (value.skipped_entry_count != 0) obj["skippedEntryCount"] = toJsonValue(value.skipped_entry_count);
  if (value.created_subject_count != 0) obj["createdSubjectCount"] = toJsonValue(value.created_subject_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CopyFriendTimetableResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("term")) fromJsonValue(json["term"], out.term);
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("copiedEntryCount")) fromJsonValue(json["copiedEntryCount"], out.copied_entry_count);
  if (json.contains("skippedEntryCount")) fromJsonValue(json["skippedEntryCount"], out.skipped_entry_count);
  if (json.contains("createdSubjectCount")) fromJsonValue(json["createdSubjectCount"], out.created_subject_count);
}
inline bool operator==(const ::tokuly::school::v1::CopyFriendTimetableResponse& a, const ::tokuly::school::v1::CopyFriendTimetableResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CopyFriendTimetableResponse& a, const ::tokuly::school::v1::CopyFriendTimetableResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateAssignmentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.subject_id.empty()) obj["subjectId"] = toJsonValue(value.subject_id);
  if (value.due_at.seconds != 0 || value.due_at.nanos != 0) obj["dueAt"] = toJsonValue(value.due_at);
  if (!value.memo.empty()) obj["memo"] = toJsonValue(value.memo);
  if (value.remind) obj["remind"] = toJsonValue(*value.remind);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateAssignmentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("subjectId")) fromJsonValue(json["subjectId"], out.subject_id);
  if (json.contains("dueAt")) fromJsonValue(json["dueAt"], out.due_at);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
  if (json.contains("remind")) fromJsonValue(json["remind"], out.remind);
}
inline bool operator==(const ::tokuly::school::v1::CreateAssignmentRequest& a, const ::tokuly::school::v1::CreateAssignmentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CreateAssignmentRequest& a, const ::tokuly::school::v1::CreateAssignmentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateAssignmentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.assignment) obj["assignment"] = toJsonValue(*value.assignment);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateAssignmentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assignment")) fromJsonValue(json["assignment"], out.assignment);
}
inline bool operator==(const ::tokuly::school::v1::CreateAssignmentResponse& a, const ::tokuly::school::v1::CreateAssignmentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CreateAssignmentResponse& a, const ::tokuly::school::v1::CreateAssignmentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateDayOverrideRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.term_id.empty()) obj["termId"] = toJsonValue(value.term_id);
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  if (!value.end_date.empty()) obj["endDate"] = toJsonValue(value.end_date);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (static_cast<int32_t>(value.follows_weekday) != 0) obj["followsWeekday"] = toJsonValue(value.follows_weekday);
  if (static_cast<int32_t>(value.week_pattern) != 0) obj["weekPattern"] = toJsonValue(value.week_pattern);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateDayOverrideRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("termId")) fromJsonValue(json["termId"], out.term_id);
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("followsWeekday")) fromJsonValue(json["followsWeekday"], out.follows_weekday);
  if (json.contains("weekPattern")) fromJsonValue(json["weekPattern"], out.week_pattern);
}
inline bool operator==(const ::tokuly::school::v1::CreateDayOverrideRequest& a, const ::tokuly::school::v1::CreateDayOverrideRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CreateDayOverrideRequest& a, const ::tokuly::school::v1::CreateDayOverrideRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateDayOverrideResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.day_override) obj["dayOverride"] = toJsonValue(*value.day_override);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateDayOverrideResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("dayOverride")) fromJsonValue(json["dayOverride"], out.day_override);
}
inline bool operator==(const ::tokuly::school::v1::CreateDayOverrideResponse& a, const ::tokuly::school::v1::CreateDayOverrideResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CreateDayOverrideResponse& a, const ::tokuly::school::v1::CreateDayOverrideResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateExamRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  if (!value.end_date.empty()) obj["endDate"] = toJsonValue(value.end_date);
  if (value.show_on_profile != 0) obj["showOnProfile"] = toJsonValue(value.show_on_profile);
  if (!value.memo.empty()) obj["memo"] = toJsonValue(value.memo);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateExamRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
  if (json.contains("showOnProfile")) fromJsonValue(json["showOnProfile"], out.show_on_profile);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
}
inline bool operator==(const ::tokuly::school::v1::CreateExamRequest& a, const ::tokuly::school::v1::CreateExamRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CreateExamRequest& a, const ::tokuly::school::v1::CreateExamRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateExamResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.exam) obj["exam"] = toJsonValue(*value.exam);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateExamResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("exam")) fromJsonValue(json["exam"], out.exam);
}
inline bool operator==(const ::tokuly::school::v1::CreateExamResponse& a, const ::tokuly::school::v1::CreateExamResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CreateExamResponse& a, const ::tokuly::school::v1::CreateExamResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateStudyRoomRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (static_cast<int32_t>(value.mode) != 0) obj["mode"] = toJsonValue(value.mode);
  if (value.pomodoro) obj["pomodoro"] = toJsonValue(*value.pomodoro);
  if (value.member_cap != 0) obj["memberCap"] = toJsonValue(value.member_cap);
  if (!value.subject_id.empty()) obj["subjectId"] = toJsonValue(value.subject_id);
  if (!value.invite_user_ids.empty()) obj["inviteUserIds"] = toJsonValue(value.invite_user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateStudyRoomRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("mode")) fromJsonValue(json["mode"], out.mode);
  if (json.contains("pomodoro")) fromJsonValue(json["pomodoro"], out.pomodoro);
  if (json.contains("memberCap")) fromJsonValue(json["memberCap"], out.member_cap);
  if (json.contains("subjectId")) fromJsonValue(json["subjectId"], out.subject_id);
  if (json.contains("inviteUserIds")) fromJsonValue(json["inviteUserIds"], out.invite_user_ids);
}
inline bool operator==(const ::tokuly::school::v1::CreateStudyRoomRequest& a, const ::tokuly::school::v1::CreateStudyRoomRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CreateStudyRoomRequest& a, const ::tokuly::school::v1::CreateStudyRoomRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateStudyRoomResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.room) obj["room"] = toJsonValue(*value.room);
  if (value.session) obj["session"] = toJsonValue(*value.session);
  if (value.heartbeat_interval_seconds != 0) obj["heartbeatIntervalSeconds"] = toJsonValue(value.heartbeat_interval_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateStudyRoomResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("room")) fromJsonValue(json["room"], out.room);
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
  if (json.contains("heartbeatIntervalSeconds")) fromJsonValue(json["heartbeatIntervalSeconds"], out.heartbeat_interval_seconds);
}
inline bool operator==(const ::tokuly::school::v1::CreateStudyRoomResponse& a, const ::tokuly::school::v1::CreateStudyRoomResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CreateStudyRoomResponse& a, const ::tokuly::school::v1::CreateStudyRoomResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateSubjectRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.short_name.empty()) obj["shortName"] = toJsonValue(value.short_name);
  if (!value.color.empty()) obj["color"] = toJsonValue(value.color);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.teacher.empty()) obj["teacher"] = toJsonValue(value.teacher);
  if (!value.room.empty()) obj["room"] = toJsonValue(value.room);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateSubjectRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("shortName")) fromJsonValue(json["shortName"], out.short_name);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("teacher")) fromJsonValue(json["teacher"], out.teacher);
  if (json.contains("room")) fromJsonValue(json["room"], out.room);
}
inline bool operator==(const ::tokuly::school::v1::CreateSubjectRequest& a, const ::tokuly::school::v1::CreateSubjectRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CreateSubjectRequest& a, const ::tokuly::school::v1::CreateSubjectRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateSubjectResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateSubjectResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
}
inline bool operator==(const ::tokuly::school::v1::CreateSubjectResponse& a, const ::tokuly::school::v1::CreateSubjectResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CreateSubjectResponse& a, const ::tokuly::school::v1::CreateSubjectResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateTermRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  if (!value.end_date.empty()) obj["endDate"] = toJsonValue(value.end_date);
  if (value.layout) obj["layout"] = toJsonValue(*value.layout);
  if (value.alternating_weeks != 0) obj["alternatingWeeks"] = toJsonValue(value.alternating_weeks);
  if (!value.week_a_date.empty()) obj["weekADate"] = toJsonValue(value.week_a_date);
  if (value.observe_public_holidays) obj["observePublicHolidays"] = toJsonValue(*value.observe_public_holidays);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (!value.shared_with_user_ids.empty()) obj["sharedWithUserIds"] = toJsonValue(value.shared_with_user_ids);
  if (value.current != 0) obj["current"] = toJsonValue(value.current);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateTermRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
  if (json.contains("layout")) fromJsonValue(json["layout"], out.layout);
  if (json.contains("alternatingWeeks")) fromJsonValue(json["alternatingWeeks"], out.alternating_weeks);
  if (json.contains("weekADate")) fromJsonValue(json["weekADate"], out.week_a_date);
  if (json.contains("observePublicHolidays")) fromJsonValue(json["observePublicHolidays"], out.observe_public_holidays);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("sharedWithUserIds")) fromJsonValue(json["sharedWithUserIds"], out.shared_with_user_ids);
  if (json.contains("current")) fromJsonValue(json["current"], out.current);
}
inline bool operator==(const ::tokuly::school::v1::CreateTermRequest& a, const ::tokuly::school::v1::CreateTermRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CreateTermRequest& a, const ::tokuly::school::v1::CreateTermRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateTermResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.term) obj["term"] = toJsonValue(*value.term);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateTermResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("term")) fromJsonValue(json["term"], out.term);
}
inline bool operator==(const ::tokuly::school::v1::CreateTermResponse& a, const ::tokuly::school::v1::CreateTermResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CreateTermResponse& a, const ::tokuly::school::v1::CreateTermResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateTimetableChangeRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.term_id.empty()) obj["termId"] = toJsonValue(value.term_id);
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.period != 0) obj["period"] = toJsonValue(value.period);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.subject_id.empty()) obj["subjectId"] = toJsonValue(value.subject_id);
  if (!value.teacher.empty()) obj["teacher"] = toJsonValue(value.teacher);
  if (!value.room.empty()) obj["room"] = toJsonValue(value.room);
  if (!value.memo.empty()) obj["memo"] = toJsonValue(value.memo);
  if (!value.to_date.empty()) obj["toDate"] = toJsonValue(value.to_date);
  if (value.to_period != 0) obj["toPeriod"] = toJsonValue(value.to_period);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateTimetableChangeRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("termId")) fromJsonValue(json["termId"], out.term_id);
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("period")) fromJsonValue(json["period"], out.period);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("subjectId")) fromJsonValue(json["subjectId"], out.subject_id);
  if (json.contains("teacher")) fromJsonValue(json["teacher"], out.teacher);
  if (json.contains("room")) fromJsonValue(json["room"], out.room);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
  if (json.contains("toDate")) fromJsonValue(json["toDate"], out.to_date);
  if (json.contains("toPeriod")) fromJsonValue(json["toPeriod"], out.to_period);
}
inline bool operator==(const ::tokuly::school::v1::CreateTimetableChangeRequest& a, const ::tokuly::school::v1::CreateTimetableChangeRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CreateTimetableChangeRequest& a, const ::tokuly::school::v1::CreateTimetableChangeRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::CreateTimetableChangeResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.change) obj["change"] = toJsonValue(*value.change);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::CreateTimetableChangeResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("change")) fromJsonValue(json["change"], out.change);
}
inline bool operator==(const ::tokuly::school::v1::CreateTimetableChangeResponse& a, const ::tokuly::school::v1::CreateTimetableChangeResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::CreateTimetableChangeResponse& a, const ::tokuly::school::v1::CreateTimetableChangeResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DayOverride& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.term_id.empty()) obj["termId"] = toJsonValue(value.term_id);
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  if (!value.end_date.empty()) obj["endDate"] = toJsonValue(value.end_date);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (static_cast<int32_t>(value.follows_weekday) != 0) obj["followsWeekday"] = toJsonValue(value.follows_weekday);
  if (static_cast<int32_t>(value.week_pattern) != 0) obj["weekPattern"] = toJsonValue(value.week_pattern);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DayOverride& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("termId")) fromJsonValue(json["termId"], out.term_id);
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("followsWeekday")) fromJsonValue(json["followsWeekday"], out.follows_weekday);
  if (json.contains("weekPattern")) fromJsonValue(json["weekPattern"], out.week_pattern);
}
inline bool operator==(const ::tokuly::school::v1::DayOverride& a, const ::tokuly::school::v1::DayOverride& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DayOverride& a, const ::tokuly::school::v1::DayOverride& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DayTotal& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.seconds != 0) obj["seconds"] = toJsonValue(value.seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DayTotal& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("seconds")) fromJsonValue(json["seconds"], out.seconds);
}
inline bool operator==(const ::tokuly::school::v1::DayTotal& a, const ::tokuly::school::v1::DayTotal& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DayTotal& a, const ::tokuly::school::v1::DayTotal& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteAssignmentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.assignment_id.empty()) obj["assignmentId"] = toJsonValue(value.assignment_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteAssignmentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assignmentId")) fromJsonValue(json["assignmentId"], out.assignment_id);
}
inline bool operator==(const ::tokuly::school::v1::DeleteAssignmentRequest& a, const ::tokuly::school::v1::DeleteAssignmentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteAssignmentRequest& a, const ::tokuly::school::v1::DeleteAssignmentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteAssignmentResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteAssignmentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::DeleteAssignmentResponse& a, const ::tokuly::school::v1::DeleteAssignmentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteAssignmentResponse& a, const ::tokuly::school::v1::DeleteAssignmentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteDayOverrideRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.day_override_id.empty()) obj["dayOverrideId"] = toJsonValue(value.day_override_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteDayOverrideRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("dayOverrideId")) fromJsonValue(json["dayOverrideId"], out.day_override_id);
}
inline bool operator==(const ::tokuly::school::v1::DeleteDayOverrideRequest& a, const ::tokuly::school::v1::DeleteDayOverrideRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteDayOverrideRequest& a, const ::tokuly::school::v1::DeleteDayOverrideRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteDayOverrideResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteDayOverrideResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::DeleteDayOverrideResponse& a, const ::tokuly::school::v1::DeleteDayOverrideResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteDayOverrideResponse& a, const ::tokuly::school::v1::DeleteDayOverrideResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteExamRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.exam_id.empty()) obj["examId"] = toJsonValue(value.exam_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteExamRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("examId")) fromJsonValue(json["examId"], out.exam_id);
}
inline bool operator==(const ::tokuly::school::v1::DeleteExamRequest& a, const ::tokuly::school::v1::DeleteExamRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteExamRequest& a, const ::tokuly::school::v1::DeleteExamRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteExamResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteExamResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::DeleteExamResponse& a, const ::tokuly::school::v1::DeleteExamResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteExamResponse& a, const ::tokuly::school::v1::DeleteExamResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteExamSubjectRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.exam_subject_id.empty()) obj["examSubjectId"] = toJsonValue(value.exam_subject_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteExamSubjectRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("examSubjectId")) fromJsonValue(json["examSubjectId"], out.exam_subject_id);
}
inline bool operator==(const ::tokuly::school::v1::DeleteExamSubjectRequest& a, const ::tokuly::school::v1::DeleteExamSubjectRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteExamSubjectRequest& a, const ::tokuly::school::v1::DeleteExamSubjectRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteExamSubjectResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteExamSubjectResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::DeleteExamSubjectResponse& a, const ::tokuly::school::v1::DeleteExamSubjectResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteExamSubjectResponse& a, const ::tokuly::school::v1::DeleteExamSubjectResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteStudySessionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.session_id.empty()) obj["sessionId"] = toJsonValue(value.session_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteStudySessionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sessionId")) fromJsonValue(json["sessionId"], out.session_id);
}
inline bool operator==(const ::tokuly::school::v1::DeleteStudySessionRequest& a, const ::tokuly::school::v1::DeleteStudySessionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteStudySessionRequest& a, const ::tokuly::school::v1::DeleteStudySessionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteStudySessionResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteStudySessionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::DeleteStudySessionResponse& a, const ::tokuly::school::v1::DeleteStudySessionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteStudySessionResponse& a, const ::tokuly::school::v1::DeleteStudySessionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteSubjectRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.subject_id.empty()) obj["subjectId"] = toJsonValue(value.subject_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteSubjectRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subjectId")) fromJsonValue(json["subjectId"], out.subject_id);
}
inline bool operator==(const ::tokuly::school::v1::DeleteSubjectRequest& a, const ::tokuly::school::v1::DeleteSubjectRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteSubjectRequest& a, const ::tokuly::school::v1::DeleteSubjectRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteSubjectResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.archived != 0) obj["archived"] = toJsonValue(value.archived);
  if (value.removed_entry_count != 0) obj["removedEntryCount"] = toJsonValue(value.removed_entry_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteSubjectResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("archived")) fromJsonValue(json["archived"], out.archived);
  if (json.contains("removedEntryCount")) fromJsonValue(json["removedEntryCount"], out.removed_entry_count);
}
inline bool operator==(const ::tokuly::school::v1::DeleteSubjectResponse& a, const ::tokuly::school::v1::DeleteSubjectResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteSubjectResponse& a, const ::tokuly::school::v1::DeleteSubjectResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteTermRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.term_id.empty()) obj["termId"] = toJsonValue(value.term_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteTermRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("termId")) fromJsonValue(json["termId"], out.term_id);
}
inline bool operator==(const ::tokuly::school::v1::DeleteTermRequest& a, const ::tokuly::school::v1::DeleteTermRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteTermRequest& a, const ::tokuly::school::v1::DeleteTermRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteTermResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteTermResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::DeleteTermResponse& a, const ::tokuly::school::v1::DeleteTermResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteTermResponse& a, const ::tokuly::school::v1::DeleteTermResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteTimetableChangeRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.change_id.empty()) obj["changeId"] = toJsonValue(value.change_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteTimetableChangeRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("changeId")) fromJsonValue(json["changeId"], out.change_id);
}
inline bool operator==(const ::tokuly::school::v1::DeleteTimetableChangeRequest& a, const ::tokuly::school::v1::DeleteTimetableChangeRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteTimetableChangeRequest& a, const ::tokuly::school::v1::DeleteTimetableChangeRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteTimetableChangeResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteTimetableChangeResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::DeleteTimetableChangeResponse& a, const ::tokuly::school::v1::DeleteTimetableChangeResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteTimetableChangeResponse& a, const ::tokuly::school::v1::DeleteTimetableChangeResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteTimetableEntriesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.term_id.empty()) obj["termId"] = toJsonValue(value.term_id);
  if (!value.entry_ids.empty()) obj["entryIds"] = toJsonValue(value.entry_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteTimetableEntriesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("termId")) fromJsonValue(json["termId"], out.term_id);
  if (json.contains("entryIds")) fromJsonValue(json["entryIds"], out.entry_ids);
}
inline bool operator==(const ::tokuly::school::v1::DeleteTimetableEntriesRequest& a, const ::tokuly::school::v1::DeleteTimetableEntriesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteTimetableEntriesRequest& a, const ::tokuly::school::v1::DeleteTimetableEntriesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::DeleteTimetableEntriesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.deleted_count != 0) obj["deletedCount"] = toJsonValue(value.deleted_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::DeleteTimetableEntriesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("deletedCount")) fromJsonValue(json["deletedCount"], out.deleted_count);
}
inline bool operator==(const ::tokuly::school::v1::DeleteTimetableEntriesResponse& a, const ::tokuly::school::v1::DeleteTimetableEntriesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::DeleteTimetableEntriesResponse& a, const ::tokuly::school::v1::DeleteTimetableEntriesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::Exam& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  if (!value.end_date.empty()) obj["endDate"] = toJsonValue(value.end_date);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.days_until_start != 0) obj["daysUntilStart"] = toJsonValue(value.days_until_start);
  if (value.days_left != 0) obj["daysLeft"] = toJsonValue(value.days_left);
  if (value.show_on_profile != 0) obj["showOnProfile"] = toJsonValue(value.show_on_profile);
  if (!value.memo.empty()) obj["memo"] = toJsonValue(value.memo);
  if (!value.subjects.empty()) obj["subjects"] = toJsonValue(value.subjects);
  if (value.timestamps) obj["timestamps"] = toJsonValue(*value.timestamps);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::Exam& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("daysUntilStart")) fromJsonValue(json["daysUntilStart"], out.days_until_start);
  if (json.contains("daysLeft")) fromJsonValue(json["daysLeft"], out.days_left);
  if (json.contains("showOnProfile")) fromJsonValue(json["showOnProfile"], out.show_on_profile);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
  if (json.contains("subjects")) fromJsonValue(json["subjects"], out.subjects);
  if (json.contains("timestamps")) fromJsonValue(json["timestamps"], out.timestamps);
}
inline bool operator==(const ::tokuly::school::v1::Exam& a, const ::tokuly::school::v1::Exam& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::Exam& a, const ::tokuly::school::v1::Exam& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ExamResult& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.score) obj["score"] = toJsonValue(*value.score);
  if (value.max_score != 0) obj["maxScore"] = toJsonValue(value.max_score);
  if (value.average) obj["average"] = toJsonValue(*value.average);
  if (value.rank) obj["rank"] = toJsonValue(*value.rank);
  if (!value.memo.empty()) obj["memo"] = toJsonValue(value.memo);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ExamResult& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("score")) fromJsonValue(json["score"], out.score);
  if (json.contains("maxScore")) fromJsonValue(json["maxScore"], out.max_score);
  if (json.contains("average")) fromJsonValue(json["average"], out.average);
  if (json.contains("rank")) fromJsonValue(json["rank"], out.rank);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
}
inline bool operator==(const ::tokuly::school::v1::ExamResult& a, const ::tokuly::school::v1::ExamResult& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ExamResult& a, const ::tokuly::school::v1::ExamResult& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ExamSubject& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.exam_id.empty()) obj["examId"] = toJsonValue(value.exam_id);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.period != 0) obj["period"] = toJsonValue(value.period);
  if (!value.scope.empty()) obj["scope"] = toJsonValue(value.scope);
  if (value.result) obj["result"] = toJsonValue(*value.result);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ExamSubject& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("examId")) fromJsonValue(json["examId"], out.exam_id);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("period")) fromJsonValue(json["period"], out.period);
  if (json.contains("scope")) fromJsonValue(json["scope"], out.scope);
  if (json.contains("result")) fromJsonValue(json["result"], out.result);
}
inline bool operator==(const ::tokuly::school::v1::ExamSubject& a, const ::tokuly::school::v1::ExamSubject& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ExamSubject& a, const ::tokuly::school::v1::ExamSubject& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::FindCommonFreePeriodsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  if (value.days != 0) obj["days"] = toJsonValue(value.days);
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::FindCommonFreePeriodsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("days")) fromJsonValue(json["days"], out.days);
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::school::v1::FindCommonFreePeriodsRequest& a, const ::tokuly::school::v1::FindCommonFreePeriodsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::FindCommonFreePeriodsRequest& a, const ::tokuly::school::v1::FindCommonFreePeriodsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::FindCommonFreePeriodsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.periods.empty()) obj["periods"] = toJsonValue(value.periods);
  if (!value.not_shared_user_ids.empty()) obj["notSharedUserIds"] = toJsonValue(value.not_shared_user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::FindCommonFreePeriodsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("periods")) fromJsonValue(json["periods"], out.periods);
  if (json.contains("notSharedUserIds")) fromJsonValue(json["notSharedUserIds"], out.not_shared_user_ids);
}
inline bool operator==(const ::tokuly::school::v1::FindCommonFreePeriodsResponse& a, const ::tokuly::school::v1::FindCommonFreePeriodsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::FindCommonFreePeriodsResponse& a, const ::tokuly::school::v1::FindCommonFreePeriodsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::FreePeriod& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.period != 0) obj["period"] = toJsonValue(value.period);
  if (value.starts_at.seconds != 0 || value.starts_at.nanos != 0) obj["startsAt"] = toJsonValue(value.starts_at);
  if (value.ends_at.seconds != 0 || value.ends_at.nanos != 0) obj["endsAt"] = toJsonValue(value.ends_at);
  if (value.start_minute != 0) obj["startMinute"] = toJsonValue(value.start_minute);
  if (value.end_minute != 0) obj["endMinute"] = toJsonValue(value.end_minute);
  if (value.between_classes != 0) obj["betweenClasses"] = toJsonValue(value.between_classes);
  if (!value.free_friends.empty()) obj["freeFriends"] = toJsonValue(value.free_friends);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::FreePeriod& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("period")) fromJsonValue(json["period"], out.period);
  if (json.contains("startsAt")) fromJsonValue(json["startsAt"], out.starts_at);
  if (json.contains("endsAt")) fromJsonValue(json["endsAt"], out.ends_at);
  if (json.contains("startMinute")) fromJsonValue(json["startMinute"], out.start_minute);
  if (json.contains("endMinute")) fromJsonValue(json["endMinute"], out.end_minute);
  if (json.contains("betweenClasses")) fromJsonValue(json["betweenClasses"], out.between_classes);
  if (json.contains("freeFriends")) fromJsonValue(json["freeFriends"], out.free_friends);
}
inline bool operator==(const ::tokuly::school::v1::FreePeriod& a, const ::tokuly::school::v1::FreePeriod& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::FreePeriod& a, const ::tokuly::school::v1::FreePeriod& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::FriendStudying& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.studying != 0) obj["studying"] = toJsonValue(value.studying);
  if (value.friend_) obj["friend"] = toJsonValue(*value.friend_);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::FriendStudying& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("studying")) fromJsonValue(json["studying"], out.studying);
  if (json.contains("friend")) fromJsonValue(json["friend"], out.friend_);
}
inline bool operator==(const ::tokuly::school::v1::FriendStudying& a, const ::tokuly::school::v1::FriendStudying& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::FriendStudying& a, const ::tokuly::school::v1::FriendStudying& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::FriendTimetable& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.term) obj["term"] = toJsonValue(*value.term);
  if (value.now) obj["now"] = toJsonValue(*value.now);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::FriendTimetable& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("term")) fromJsonValue(json["term"], out.term);
  if (json.contains("now")) fromJsonValue(json["now"], out.now);
}
inline bool operator==(const ::tokuly::school::v1::FriendTimetable& a, const ::tokuly::school::v1::FriendTimetable& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::FriendTimetable& a, const ::tokuly::school::v1::FriendTimetable& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetCurrentStudySessionRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetCurrentStudySessionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::GetCurrentStudySessionRequest& a, const ::tokuly::school::v1::GetCurrentStudySessionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetCurrentStudySessionRequest& a, const ::tokuly::school::v1::GetCurrentStudySessionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetCurrentStudySessionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.session) obj["session"] = toJsonValue(*value.session);
  if (value.heartbeat_interval_seconds != 0) obj["heartbeatIntervalSeconds"] = toJsonValue(value.heartbeat_interval_seconds);
  if (value.idle_timeout_seconds != 0) obj["idleTimeoutSeconds"] = toJsonValue(value.idle_timeout_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetCurrentStudySessionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
  if (json.contains("heartbeatIntervalSeconds")) fromJsonValue(json["heartbeatIntervalSeconds"], out.heartbeat_interval_seconds);
  if (json.contains("idleTimeoutSeconds")) fromJsonValue(json["idleTimeoutSeconds"], out.idle_timeout_seconds);
}
inline bool operator==(const ::tokuly::school::v1::GetCurrentStudySessionResponse& a, const ::tokuly::school::v1::GetCurrentStudySessionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetCurrentStudySessionResponse& a, const ::tokuly::school::v1::GetCurrentStudySessionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetDayRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetDayRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::school::v1::GetDayRequest& a, const ::tokuly::school::v1::GetDayRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetDayRequest& a, const ::tokuly::school::v1::GetDayRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetDayResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.day) obj["day"] = toJsonValue(*value.day);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetDayResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("day")) fromJsonValue(json["day"], out.day);
}
inline bool operator==(const ::tokuly::school::v1::GetDayResponse& a, const ::tokuly::school::v1::GetDayResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetDayResponse& a, const ::tokuly::school::v1::GetDayResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetExamRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.exam_id.empty()) obj["examId"] = toJsonValue(value.exam_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetExamRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("examId")) fromJsonValue(json["examId"], out.exam_id);
}
inline bool operator==(const ::tokuly::school::v1::GetExamRequest& a, const ::tokuly::school::v1::GetExamRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetExamRequest& a, const ::tokuly::school::v1::GetExamRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetExamResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.exam) obj["exam"] = toJsonValue(*value.exam);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetExamResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("exam")) fromJsonValue(json["exam"], out.exam);
}
inline bool operator==(const ::tokuly::school::v1::GetExamResponse& a, const ::tokuly::school::v1::GetExamResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetExamResponse& a, const ::tokuly::school::v1::GetExamResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetFriendTimetableRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.term_id.empty()) obj["termId"] = toJsonValue(value.term_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetFriendTimetableRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("termId")) fromJsonValue(json["termId"], out.term_id);
}
inline bool operator==(const ::tokuly::school::v1::GetFriendTimetableRequest& a, const ::tokuly::school::v1::GetFriendTimetableRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetFriendTimetableRequest& a, const ::tokuly::school::v1::GetFriendTimetableRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetFriendTimetableResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.term) obj["term"] = toJsonValue(*value.term);
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (!value.other_terms.empty()) obj["otherTerms"] = toJsonValue(value.other_terms);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetFriendTimetableResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("term")) fromJsonValue(json["term"], out.term);
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("otherTerms")) fromJsonValue(json["otherTerms"], out.other_terms);
}
inline bool operator==(const ::tokuly::school::v1::GetFriendTimetableResponse& a, const ::tokuly::school::v1::GetFriendTimetableResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetFriendTimetableResponse& a, const ::tokuly::school::v1::GetFriendTimetableResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetNowRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetNowRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::school::v1::GetNowRequest& a, const ::tokuly::school::v1::GetNowRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetNowRequest& a, const ::tokuly::school::v1::GetNowRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetNowResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.now) obj["now"] = toJsonValue(*value.now);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetNowResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("now")) fromJsonValue(json["now"], out.now);
}
inline bool operator==(const ::tokuly::school::v1::GetNowResponse& a, const ::tokuly::school::v1::GetNowResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetNowResponse& a, const ::tokuly::school::v1::GetNowResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetSchoolSettingsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetSchoolSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::GetSchoolSettingsRequest& a, const ::tokuly::school::v1::GetSchoolSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetSchoolSettingsRequest& a, const ::tokuly::school::v1::GetSchoolSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetSchoolSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetSchoolSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::school::v1::GetSchoolSettingsResponse& a, const ::tokuly::school::v1::GetSchoolSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetSchoolSettingsResponse& a, const ::tokuly::school::v1::GetSchoolSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyHeatmapRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.end_date.empty()) obj["endDate"] = toJsonValue(value.end_date);
  if (value.days != 0) obj["days"] = toJsonValue(value.days);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyHeatmapRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
  if (json.contains("days")) fromJsonValue(json["days"], out.days);
}
inline bool operator==(const ::tokuly::school::v1::GetStudyHeatmapRequest& a, const ::tokuly::school::v1::GetStudyHeatmapRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetStudyHeatmapRequest& a, const ::tokuly::school::v1::GetStudyHeatmapRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyHeatmapResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  if (!value.end_date.empty()) obj["endDate"] = toJsonValue(value.end_date);
  if (!value.days.empty()) obj["days"] = toJsonValue(value.days);
  if (value.max_seconds != 0) obj["maxSeconds"] = toJsonValue(value.max_seconds);
  if (value.total_seconds != 0) obj["totalSeconds"] = toJsonValue(value.total_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyHeatmapResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
  if (json.contains("days")) fromJsonValue(json["days"], out.days);
  if (json.contains("maxSeconds")) fromJsonValue(json["maxSeconds"], out.max_seconds);
  if (json.contains("totalSeconds")) fromJsonValue(json["totalSeconds"], out.total_seconds);
}
inline bool operator==(const ::tokuly::school::v1::GetStudyHeatmapResponse& a, const ::tokuly::school::v1::GetStudyHeatmapResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetStudyHeatmapResponse& a, const ::tokuly::school::v1::GetStudyHeatmapResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyProgressRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyProgressRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::GetStudyProgressRequest& a, const ::tokuly::school::v1::GetStudyProgressRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetStudyProgressRequest& a, const ::tokuly::school::v1::GetStudyProgressRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyProgressResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.progress) obj["progress"] = toJsonValue(*value.progress);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyProgressResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("progress")) fromJsonValue(json["progress"], out.progress);
}
inline bool operator==(const ::tokuly::school::v1::GetStudyProgressResponse& a, const ::tokuly::school::v1::GetStudyProgressResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetStudyProgressResponse& a, const ::tokuly::school::v1::GetStudyProgressResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyRankingRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.anchor_date.empty()) obj["anchorDate"] = toJsonValue(value.anchor_date);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyRankingRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("anchorDate")) fromJsonValue(json["anchorDate"], out.anchor_date);
}
inline bool operator==(const ::tokuly::school::v1::GetStudyRankingRequest& a, const ::tokuly::school::v1::GetStudyRankingRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetStudyRankingRequest& a, const ::tokuly::school::v1::GetStudyRankingRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyRankingResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.joined != 0) obj["joined"] = toJsonValue(value.joined);
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  if (!value.end_date.empty()) obj["endDate"] = toJsonValue(value.end_date);
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyRankingResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("joined")) fromJsonValue(json["joined"], out.joined);
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
}
inline bool operator==(const ::tokuly::school::v1::GetStudyRankingResponse& a, const ::tokuly::school::v1::GetStudyRankingResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetStudyRankingResponse& a, const ::tokuly::school::v1::GetStudyRankingResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyRoomRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.room_id.empty()) obj["roomId"] = toJsonValue(value.room_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyRoomRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("roomId")) fromJsonValue(json["roomId"], out.room_id);
}
inline bool operator==(const ::tokuly::school::v1::GetStudyRoomRequest& a, const ::tokuly::school::v1::GetStudyRoomRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetStudyRoomRequest& a, const ::tokuly::school::v1::GetStudyRoomRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudyRoomResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.room) obj["room"] = toJsonValue(*value.room);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudyRoomResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("room")) fromJsonValue(json["room"], out.room);
}
inline bool operator==(const ::tokuly::school::v1::GetStudyRoomResponse& a, const ::tokuly::school::v1::GetStudyRoomResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetStudyRoomResponse& a, const ::tokuly::school::v1::GetStudyRoomResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudySummaryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.period) != 0) obj["period"] = toJsonValue(value.period);
  if (!value.anchor_date.empty()) obj["anchorDate"] = toJsonValue(value.anchor_date);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudySummaryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("period")) fromJsonValue(json["period"], out.period);
  if (json.contains("anchorDate")) fromJsonValue(json["anchorDate"], out.anchor_date);
}
inline bool operator==(const ::tokuly::school::v1::GetStudySummaryRequest& a, const ::tokuly::school::v1::GetStudySummaryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetStudySummaryRequest& a, const ::tokuly::school::v1::GetStudySummaryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetStudySummaryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  if (!value.end_date.empty()) obj["endDate"] = toJsonValue(value.end_date);
  if (value.total_seconds != 0) obj["totalSeconds"] = toJsonValue(value.total_seconds);
  if (value.previous_total_seconds != 0) obj["previousTotalSeconds"] = toJsonValue(value.previous_total_seconds);
  if (!value.days.empty()) obj["days"] = toJsonValue(value.days);
  if (!value.subjects.empty()) obj["subjects"] = toJsonValue(value.subjects);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetStudySummaryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
  if (json.contains("totalSeconds")) fromJsonValue(json["totalSeconds"], out.total_seconds);
  if (json.contains("previousTotalSeconds")) fromJsonValue(json["previousTotalSeconds"], out.previous_total_seconds);
  if (json.contains("days")) fromJsonValue(json["days"], out.days);
  if (json.contains("subjects")) fromJsonValue(json["subjects"], out.subjects);
}
inline bool operator==(const ::tokuly::school::v1::GetStudySummaryResponse& a, const ::tokuly::school::v1::GetStudySummaryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetStudySummaryResponse& a, const ::tokuly::school::v1::GetStudySummaryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetTermRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.term_id.empty()) obj["termId"] = toJsonValue(value.term_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetTermRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("termId")) fromJsonValue(json["termId"], out.term_id);
}
inline bool operator==(const ::tokuly::school::v1::GetTermRequest& a, const ::tokuly::school::v1::GetTermRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetTermRequest& a, const ::tokuly::school::v1::GetTermRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::GetTermResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.term) obj["term"] = toJsonValue(*value.term);
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (!value.changes.empty()) obj["changes"] = toJsonValue(value.changes);
  if (!value.day_overrides.empty()) obj["dayOverrides"] = toJsonValue(value.day_overrides);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::GetTermResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("term")) fromJsonValue(json["term"], out.term);
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("changes")) fromJsonValue(json["changes"], out.changes);
  if (json.contains("dayOverrides")) fromJsonValue(json["dayOverrides"], out.day_overrides);
}
inline bool operator==(const ::tokuly::school::v1::GetTermResponse& a, const ::tokuly::school::v1::GetTermResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::GetTermResponse& a, const ::tokuly::school::v1::GetTermResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::HeartbeatStudySessionRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::HeartbeatStudySessionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::HeartbeatStudySessionRequest& a, const ::tokuly::school::v1::HeartbeatStudySessionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::HeartbeatStudySessionRequest& a, const ::tokuly::school::v1::HeartbeatStudySessionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::HeartbeatStudySessionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.session) obj["session"] = toJsonValue(*value.session);
  if (value.heartbeat_interval_seconds != 0) obj["heartbeatIntervalSeconds"] = toJsonValue(value.heartbeat_interval_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::HeartbeatStudySessionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
  if (json.contains("heartbeatIntervalSeconds")) fromJsonValue(json["heartbeatIntervalSeconds"], out.heartbeat_interval_seconds);
}
inline bool operator==(const ::tokuly::school::v1::HeartbeatStudySessionResponse& a, const ::tokuly::school::v1::HeartbeatStudySessionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::HeartbeatStudySessionResponse& a, const ::tokuly::school::v1::HeartbeatStudySessionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::InviteToStudyRoomRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.room_id.empty()) obj["roomId"] = toJsonValue(value.room_id);
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::InviteToStudyRoomRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("roomId")) fromJsonValue(json["roomId"], out.room_id);
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::school::v1::InviteToStudyRoomRequest& a, const ::tokuly::school::v1::InviteToStudyRoomRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::InviteToStudyRoomRequest& a, const ::tokuly::school::v1::InviteToStudyRoomRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::InviteToStudyRoomResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.invitees.empty()) obj["invitees"] = toJsonValue(value.invitees);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::InviteToStudyRoomResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("invitees")) fromJsonValue(json["invitees"], out.invitees);
}
inline bool operator==(const ::tokuly::school::v1::InviteToStudyRoomResponse& a, const ::tokuly::school::v1::InviteToStudyRoomResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::InviteToStudyRoomResponse& a, const ::tokuly::school::v1::InviteToStudyRoomResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::JoinStudyRoomRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.room_id.empty()) obj["roomId"] = toJsonValue(value.room_id);
  if (!value.subject_id.empty()) obj["subjectId"] = toJsonValue(value.subject_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::JoinStudyRoomRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("roomId")) fromJsonValue(json["roomId"], out.room_id);
  if (json.contains("subjectId")) fromJsonValue(json["subjectId"], out.subject_id);
}
inline bool operator==(const ::tokuly::school::v1::JoinStudyRoomRequest& a, const ::tokuly::school::v1::JoinStudyRoomRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::JoinStudyRoomRequest& a, const ::tokuly::school::v1::JoinStudyRoomRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::JoinStudyRoomResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.room) obj["room"] = toJsonValue(*value.room);
  if (value.session) obj["session"] = toJsonValue(*value.session);
  if (value.heartbeat_interval_seconds != 0) obj["heartbeatIntervalSeconds"] = toJsonValue(value.heartbeat_interval_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::JoinStudyRoomResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("room")) fromJsonValue(json["room"], out.room);
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
  if (json.contains("heartbeatIntervalSeconds")) fromJsonValue(json["heartbeatIntervalSeconds"], out.heartbeat_interval_seconds);
}
inline bool operator==(const ::tokuly::school::v1::JoinStudyRoomResponse& a, const ::tokuly::school::v1::JoinStudyRoomResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::JoinStudyRoomResponse& a, const ::tokuly::school::v1::JoinStudyRoomResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::LayoutPresetInfo& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.preset) != 0) obj["preset"] = toJsonValue(value.preset);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (value.layout) obj["layout"] = toJsonValue(*value.layout);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::LayoutPresetInfo& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("preset")) fromJsonValue(json["preset"], out.preset);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("layout")) fromJsonValue(json["layout"], out.layout);
}
inline bool operator==(const ::tokuly::school::v1::LayoutPresetInfo& a, const ::tokuly::school::v1::LayoutPresetInfo& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::LayoutPresetInfo& a, const ::tokuly::school::v1::LayoutPresetInfo& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::LeaveStudyRoomRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::LeaveStudyRoomRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::LeaveStudyRoomRequest& a, const ::tokuly::school::v1::LeaveStudyRoomRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::LeaveStudyRoomRequest& a, const ::tokuly::school::v1::LeaveStudyRoomRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::LeaveStudyRoomResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.session) obj["session"] = toJsonValue(*value.session);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::LeaveStudyRoomResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
}
inline bool operator==(const ::tokuly::school::v1::LeaveStudyRoomResponse& a, const ::tokuly::school::v1::LeaveStudyRoomResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::LeaveStudyRoomResponse& a, const ::tokuly::school::v1::LeaveStudyRoomResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListAssignmentsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.filter) != 0) obj["filter"] = toJsonValue(value.filter);
  if (!value.subject_id.empty()) obj["subjectId"] = toJsonValue(value.subject_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListAssignmentsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("filter")) fromJsonValue(json["filter"], out.filter);
  if (json.contains("subjectId")) fromJsonValue(json["subjectId"], out.subject_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::school::v1::ListAssignmentsRequest& a, const ::tokuly::school::v1::ListAssignmentsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListAssignmentsRequest& a, const ::tokuly::school::v1::ListAssignmentsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListAssignmentsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.assignments.empty()) obj["assignments"] = toJsonValue(value.assignments);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.open_count != 0) obj["openCount"] = toJsonValue(value.open_count);
  if (value.overdue_count != 0) obj["overdueCount"] = toJsonValue(value.overdue_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListAssignmentsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assignments")) fromJsonValue(json["assignments"], out.assignments);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("openCount")) fromJsonValue(json["openCount"], out.open_count);
  if (json.contains("overdueCount")) fromJsonValue(json["overdueCount"], out.overdue_count);
}
inline bool operator==(const ::tokuly::school::v1::ListAssignmentsResponse& a, const ::tokuly::school::v1::ListAssignmentsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListAssignmentsResponse& a, const ::tokuly::school::v1::ListAssignmentsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListDaysRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  if (!value.end_date.empty()) obj["endDate"] = toJsonValue(value.end_date);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListDaysRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::school::v1::ListDaysRequest& a, const ::tokuly::school::v1::ListDaysRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListDaysRequest& a, const ::tokuly::school::v1::ListDaysRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListDaysResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.days.empty()) obj["days"] = toJsonValue(value.days);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListDaysResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("days")) fromJsonValue(json["days"], out.days);
}
inline bool operator==(const ::tokuly::school::v1::ListDaysResponse& a, const ::tokuly::school::v1::ListDaysResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListDaysResponse& a, const ::tokuly::school::v1::ListDaysResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListExamsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListExamsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::ListExamsRequest& a, const ::tokuly::school::v1::ListExamsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListExamsRequest& a, const ::tokuly::school::v1::ListExamsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListExamsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.exams.empty()) obj["exams"] = toJsonValue(value.exams);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListExamsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("exams")) fromJsonValue(json["exams"], out.exams);
}
inline bool operator==(const ::tokuly::school::v1::ListExamsResponse& a, const ::tokuly::school::v1::ListExamsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListExamsResponse& a, const ::tokuly::school::v1::ListExamsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListFriendTimetablesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListFriendTimetablesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::school::v1::ListFriendTimetablesRequest& a, const ::tokuly::school::v1::ListFriendTimetablesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListFriendTimetablesRequest& a, const ::tokuly::school::v1::ListFriendTimetablesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListFriendTimetablesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.timetables.empty()) obj["timetables"] = toJsonValue(value.timetables);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListFriendTimetablesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("timetables")) fromJsonValue(json["timetables"], out.timetables);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::school::v1::ListFriendTimetablesResponse& a, const ::tokuly::school::v1::ListFriendTimetablesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListFriendTimetablesResponse& a, const ::tokuly::school::v1::ListFriendTimetablesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListLayoutPresetsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListLayoutPresetsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::ListLayoutPresetsRequest& a, const ::tokuly::school::v1::ListLayoutPresetsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListLayoutPresetsRequest& a, const ::tokuly::school::v1::ListLayoutPresetsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListLayoutPresetsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.presets.empty()) obj["presets"] = toJsonValue(value.presets);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListLayoutPresetsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("presets")) fromJsonValue(json["presets"], out.presets);
}
inline bool operator==(const ::tokuly::school::v1::ListLayoutPresetsResponse& a, const ::tokuly::school::v1::ListLayoutPresetsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListLayoutPresetsResponse& a, const ::tokuly::school::v1::ListLayoutPresetsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudyCheersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.session_id.empty()) obj["sessionId"] = toJsonValue(value.session_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudyCheersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sessionId")) fromJsonValue(json["sessionId"], out.session_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::school::v1::ListStudyCheersRequest& a, const ::tokuly::school::v1::ListStudyCheersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListStudyCheersRequest& a, const ::tokuly::school::v1::ListStudyCheersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudyCheersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.cheers.empty()) obj["cheers"] = toJsonValue(value.cheers);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudyCheersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("cheers")) fromJsonValue(json["cheers"], out.cheers);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::school::v1::ListStudyCheersResponse& a, const ::tokuly::school::v1::ListStudyCheersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListStudyCheersResponse& a, const ::tokuly::school::v1::ListStudyCheersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudyRoomsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.scope) != 0) obj["scope"] = toJsonValue(value.scope);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudyRoomsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("scope")) fromJsonValue(json["scope"], out.scope);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::school::v1::ListStudyRoomsRequest& a, const ::tokuly::school::v1::ListStudyRoomsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListStudyRoomsRequest& a, const ::tokuly::school::v1::ListStudyRoomsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudyRoomsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.rooms.empty()) obj["rooms"] = toJsonValue(value.rooms);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudyRoomsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("rooms")) fromJsonValue(json["rooms"], out.rooms);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::school::v1::ListStudyRoomsResponse& a, const ::tokuly::school::v1::ListStudyRoomsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListStudyRoomsResponse& a, const ::tokuly::school::v1::ListStudyRoomsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudySessionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (!value.subject_id.empty()) obj["subjectId"] = toJsonValue(value.subject_id);
  if (!value.from_date.empty()) obj["fromDate"] = toJsonValue(value.from_date);
  if (!value.to_date.empty()) obj["toDate"] = toJsonValue(value.to_date);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudySessionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("subjectId")) fromJsonValue(json["subjectId"], out.subject_id);
  if (json.contains("fromDate")) fromJsonValue(json["fromDate"], out.from_date);
  if (json.contains("toDate")) fromJsonValue(json["toDate"], out.to_date);
}
inline bool operator==(const ::tokuly::school::v1::ListStudySessionsRequest& a, const ::tokuly::school::v1::ListStudySessionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListStudySessionsRequest& a, const ::tokuly::school::v1::ListStudySessionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudySessionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.sessions.empty()) obj["sessions"] = toJsonValue(value.sessions);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudySessionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sessions")) fromJsonValue(json["sessions"], out.sessions);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::school::v1::ListStudySessionsResponse& a, const ::tokuly::school::v1::ListStudySessionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListStudySessionsResponse& a, const ::tokuly::school::v1::ListStudySessionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudyingFriendsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudyingFriendsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::ListStudyingFriendsRequest& a, const ::tokuly::school::v1::ListStudyingFriendsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListStudyingFriendsRequest& a, const ::tokuly::school::v1::ListStudyingFriendsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListStudyingFriendsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.friends.empty()) obj["friends"] = toJsonValue(value.friends);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListStudyingFriendsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("friends")) fromJsonValue(json["friends"], out.friends);
}
inline bool operator==(const ::tokuly::school::v1::ListStudyingFriendsResponse& a, const ::tokuly::school::v1::ListStudyingFriendsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListStudyingFriendsResponse& a, const ::tokuly::school::v1::ListStudyingFriendsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListSubjectsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.include_archived != 0) obj["includeArchived"] = toJsonValue(value.include_archived);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListSubjectsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("includeArchived")) fromJsonValue(json["includeArchived"], out.include_archived);
}
inline bool operator==(const ::tokuly::school::v1::ListSubjectsRequest& a, const ::tokuly::school::v1::ListSubjectsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListSubjectsRequest& a, const ::tokuly::school::v1::ListSubjectsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListSubjectsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.subjects.empty()) obj["subjects"] = toJsonValue(value.subjects);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListSubjectsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subjects")) fromJsonValue(json["subjects"], out.subjects);
}
inline bool operator==(const ::tokuly::school::v1::ListSubjectsResponse& a, const ::tokuly::school::v1::ListSubjectsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListSubjectsResponse& a, const ::tokuly::school::v1::ListSubjectsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListTermsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListTermsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::ListTermsRequest& a, const ::tokuly::school::v1::ListTermsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListTermsRequest& a, const ::tokuly::school::v1::ListTermsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ListTermsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.terms.empty()) obj["terms"] = toJsonValue(value.terms);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ListTermsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("terms")) fromJsonValue(json["terms"], out.terms);
}
inline bool operator==(const ::tokuly::school::v1::ListTermsResponse& a, const ::tokuly::school::v1::ListTermsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ListTermsResponse& a, const ::tokuly::school::v1::ListTermsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::LogStudySessionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.started_at.seconds != 0 || value.started_at.nanos != 0) obj["startedAt"] = toJsonValue(value.started_at);
  if (value.ended_at.seconds != 0 || value.ended_at.nanos != 0) obj["endedAt"] = toJsonValue(value.ended_at);
  if (!value.subject_id.empty()) obj["subjectId"] = toJsonValue(value.subject_id);
  if (!value.memo.empty()) obj["memo"] = toJsonValue(value.memo);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::LogStudySessionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("startedAt")) fromJsonValue(json["startedAt"], out.started_at);
  if (json.contains("endedAt")) fromJsonValue(json["endedAt"], out.ended_at);
  if (json.contains("subjectId")) fromJsonValue(json["subjectId"], out.subject_id);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
}
inline bool operator==(const ::tokuly::school::v1::LogStudySessionRequest& a, const ::tokuly::school::v1::LogStudySessionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::LogStudySessionRequest& a, const ::tokuly::school::v1::LogStudySessionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::LogStudySessionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.session) obj["session"] = toJsonValue(*value.session);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::LogStudySessionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
}
inline bool operator==(const ::tokuly::school::v1::LogStudySessionResponse& a, const ::tokuly::school::v1::LogStudySessionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::LogStudySessionResponse& a, const ::tokuly::school::v1::LogStudySessionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PauseStudySessionRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PauseStudySessionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::PauseStudySessionRequest& a, const ::tokuly::school::v1::PauseStudySessionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::PauseStudySessionRequest& a, const ::tokuly::school::v1::PauseStudySessionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PauseStudySessionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.session) obj["session"] = toJsonValue(*value.session);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PauseStudySessionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
}
inline bool operator==(const ::tokuly::school::v1::PauseStudySessionResponse& a, const ::tokuly::school::v1::PauseStudySessionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::PauseStudySessionResponse& a, const ::tokuly::school::v1::PauseStudySessionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::Period& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.number != 0) obj["number"] = toJsonValue(value.number);
  if (value.start_minute != 0) obj["startMinute"] = toJsonValue(value.start_minute);
  if (value.end_minute != 0) obj["endMinute"] = toJsonValue(value.end_minute);
  if (!value.label.empty()) obj["label"] = toJsonValue(value.label);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::Period& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("number")) fromJsonValue(json["number"], out.number);
  if (json.contains("startMinute")) fromJsonValue(json["startMinute"], out.start_minute);
  if (json.contains("endMinute")) fromJsonValue(json["endMinute"], out.end_minute);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
}
inline bool operator==(const ::tokuly::school::v1::Period& a, const ::tokuly::school::v1::Period& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::Period& a, const ::tokuly::school::v1::Period& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PeriodLayout& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.preset) != 0) obj["preset"] = toJsonValue(value.preset);
  if (!value.periods.empty()) obj["periods"] = toJsonValue(value.periods);
  if (!value.weekdays.empty()) obj["weekdays"] = toJsonValue(value.weekdays);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PeriodLayout& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("preset")) fromJsonValue(json["preset"], out.preset);
  if (json.contains("periods")) fromJsonValue(json["periods"], out.periods);
  if (json.contains("weekdays")) fromJsonValue(json["weekdays"], out.weekdays);
}
inline bool operator==(const ::tokuly::school::v1::PeriodLayout& a, const ::tokuly::school::v1::PeriodLayout& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::PeriodLayout& a, const ::tokuly::school::v1::PeriodLayout& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PomodoroConfig& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.work_minutes != 0) obj["workMinutes"] = toJsonValue(value.work_minutes);
  if (value.break_minutes != 0) obj["breakMinutes"] = toJsonValue(value.break_minutes);
  if (value.long_break_minutes != 0) obj["longBreakMinutes"] = toJsonValue(value.long_break_minutes);
  if (value.rounds != 0) obj["rounds"] = toJsonValue(value.rounds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PomodoroConfig& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("workMinutes")) fromJsonValue(json["workMinutes"], out.work_minutes);
  if (json.contains("breakMinutes")) fromJsonValue(json["breakMinutes"], out.break_minutes);
  if (json.contains("longBreakMinutes")) fromJsonValue(json["longBreakMinutes"], out.long_break_minutes);
  if (json.contains("rounds")) fromJsonValue(json["rounds"], out.rounds);
}
inline bool operator==(const ::tokuly::school::v1::PomodoroConfig& a, const ::tokuly::school::v1::PomodoroConfig& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::PomodoroConfig& a, const ::tokuly::school::v1::PomodoroConfig& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PutExamSubjectRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.exam_id.empty()) obj["examId"] = toJsonValue(value.exam_id);
  if (!value.exam_subject_id.empty()) obj["examSubjectId"] = toJsonValue(value.exam_subject_id);
  if (!value.subject_id.empty()) obj["subjectId"] = toJsonValue(value.subject_id);
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.period != 0) obj["period"] = toJsonValue(value.period);
  if (!value.scope.empty()) obj["scope"] = toJsonValue(value.scope);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PutExamSubjectRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("examId")) fromJsonValue(json["examId"], out.exam_id);
  if (json.contains("examSubjectId")) fromJsonValue(json["examSubjectId"], out.exam_subject_id);
  if (json.contains("subjectId")) fromJsonValue(json["subjectId"], out.subject_id);
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("period")) fromJsonValue(json["period"], out.period);
  if (json.contains("scope")) fromJsonValue(json["scope"], out.scope);
}
inline bool operator==(const ::tokuly::school::v1::PutExamSubjectRequest& a, const ::tokuly::school::v1::PutExamSubjectRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::PutExamSubjectRequest& a, const ::tokuly::school::v1::PutExamSubjectRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PutExamSubjectResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.exam_subject) obj["examSubject"] = toJsonValue(*value.exam_subject);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PutExamSubjectResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("examSubject")) fromJsonValue(json["examSubject"], out.exam_subject);
}
inline bool operator==(const ::tokuly::school::v1::PutExamSubjectResponse& a, const ::tokuly::school::v1::PutExamSubjectResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::PutExamSubjectResponse& a, const ::tokuly::school::v1::PutExamSubjectResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PutTimetableEntriesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.term_id.empty()) obj["termId"] = toJsonValue(value.term_id);
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PutTimetableEntriesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("termId")) fromJsonValue(json["termId"], out.term_id);
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
}
inline bool operator==(const ::tokuly::school::v1::PutTimetableEntriesRequest& a, const ::tokuly::school::v1::PutTimetableEntriesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::PutTimetableEntriesRequest& a, const ::tokuly::school::v1::PutTimetableEntriesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::PutTimetableEntriesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (!value.replaced_entry_ids.empty()) obj["replacedEntryIds"] = toJsonValue(value.replaced_entry_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::PutTimetableEntriesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("replacedEntryIds")) fromJsonValue(json["replacedEntryIds"], out.replaced_entry_ids);
}
inline bool operator==(const ::tokuly::school::v1::PutTimetableEntriesResponse& a, const ::tokuly::school::v1::PutTimetableEntriesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::PutTimetableEntriesResponse& a, const ::tokuly::school::v1::PutTimetableEntriesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RankingEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.rank != 0) obj["rank"] = toJsonValue(value.rank);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.seconds != 0) obj["seconds"] = toJsonValue(value.seconds);
  if (value.me != 0) obj["me"] = toJsonValue(value.me);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RankingEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("rank")) fromJsonValue(json["rank"], out.rank);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("seconds")) fromJsonValue(json["seconds"], out.seconds);
  if (json.contains("me")) fromJsonValue(json["me"], out.me);
}
inline bool operator==(const ::tokuly::school::v1::RankingEntry& a, const ::tokuly::school::v1::RankingEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::RankingEntry& a, const ::tokuly::school::v1::RankingEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RemoveStudyRoomMemberRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.room_id.empty()) obj["roomId"] = toJsonValue(value.room_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RemoveStudyRoomMemberRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("roomId")) fromJsonValue(json["roomId"], out.room_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::school::v1::RemoveStudyRoomMemberRequest& a, const ::tokuly::school::v1::RemoveStudyRoomMemberRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::RemoveStudyRoomMemberRequest& a, const ::tokuly::school::v1::RemoveStudyRoomMemberRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RemoveStudyRoomMemberResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RemoveStudyRoomMemberResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::RemoveStudyRoomMemberResponse& a, const ::tokuly::school::v1::RemoveStudyRoomMemberResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::RemoveStudyRoomMemberResponse& a, const ::tokuly::school::v1::RemoveStudyRoomMemberResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ResumeStudySessionRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ResumeStudySessionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::ResumeStudySessionRequest& a, const ::tokuly::school::v1::ResumeStudySessionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ResumeStudySessionRequest& a, const ::tokuly::school::v1::ResumeStudySessionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ResumeStudySessionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.session) obj["session"] = toJsonValue(*value.session);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ResumeStudySessionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
}
inline bool operator==(const ::tokuly::school::v1::ResumeStudySessionResponse& a, const ::tokuly::school::v1::ResumeStudySessionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ResumeStudySessionResponse& a, const ::tokuly::school::v1::ResumeStudySessionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RoomClosed& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.room_id.empty()) obj["roomId"] = toJsonValue(value.room_id);
  if (static_cast<int32_t>(value.reason) != 0) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomClosed& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("roomId")) fromJsonValue(json["roomId"], out.room_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::school::v1::RoomClosed& a, const ::tokuly::school::v1::RoomClosed& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::RoomClosed& a, const ::tokuly::school::v1::RoomClosed& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RoomLeft& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.room_id.empty()) obj["roomId"] = toJsonValue(value.room_id);
  if (static_cast<int32_t>(value.reason) != 0) obj["reason"] = toJsonValue(value.reason);
  if (value.session) obj["session"] = toJsonValue(*value.session);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomLeft& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("roomId")) fromJsonValue(json["roomId"], out.room_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
}
inline bool operator==(const ::tokuly::school::v1::RoomLeft& a, const ::tokuly::school::v1::RoomLeft& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::RoomLeft& a, const ::tokuly::school::v1::RoomLeft& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RoomMember& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (value.joined_at.seconds != 0 || value.joined_at.nanos != 0) obj["joinedAt"] = toJsonValue(value.joined_at);
  if (value.studied_seconds != 0) obj["studiedSeconds"] = toJsonValue(value.studied_seconds);
  if (value.host != 0) obj["host"] = toJsonValue(value.host);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomMember& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("joinedAt")) fromJsonValue(json["joinedAt"], out.joined_at);
  if (json.contains("studiedSeconds")) fromJsonValue(json["studiedSeconds"], out.studied_seconds);
  if (json.contains("host")) fromJsonValue(json["host"], out.host);
}
inline bool operator==(const ::tokuly::school::v1::RoomMember& a, const ::tokuly::school::v1::RoomMember& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::RoomMember& a, const ::tokuly::school::v1::RoomMember& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RoomMemberLeft& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (static_cast<int32_t>(value.reason) != 0) obj["reason"] = toJsonValue(value.reason);
  if (value.member_count != 0) obj["memberCount"] = toJsonValue(value.member_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomMemberLeft& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("memberCount")) fromJsonValue(json["memberCount"], out.member_count);
}
inline bool operator==(const ::tokuly::school::v1::RoomMemberLeft& a, const ::tokuly::school::v1::RoomMemberLeft& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::RoomMemberLeft& a, const ::tokuly::school::v1::RoomMemberLeft& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::RoomReactionSent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.from) obj["from"] = toJsonValue(*value.from);
  if (static_cast<int32_t>(value.reaction) != 0) obj["reaction"] = toJsonValue(value.reaction);
  if (!value.to_user_id.empty()) obj["toUserId"] = toJsonValue(value.to_user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::RoomReactionSent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("reaction")) fromJsonValue(json["reaction"], out.reaction);
  if (json.contains("toUserId")) fromJsonValue(json["toUserId"], out.to_user_id);
}
inline bool operator==(const ::tokuly::school::v1::RoomReactionSent& a, const ::tokuly::school::v1::RoomReactionSent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::RoomReactionSent& a, const ::tokuly::school::v1::RoomReactionSent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::ScheduledClass& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.period != 0) obj["period"] = toJsonValue(value.period);
  if (value.starts_at.seconds != 0 || value.starts_at.nanos != 0) obj["startsAt"] = toJsonValue(value.starts_at);
  if (value.ends_at.seconds != 0 || value.ends_at.nanos != 0) obj["endsAt"] = toJsonValue(value.ends_at);
  if (value.start_minute != 0) obj["startMinute"] = toJsonValue(value.start_minute);
  if (value.end_minute != 0) obj["endMinute"] = toJsonValue(value.end_minute);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.teacher.empty()) obj["teacher"] = toJsonValue(value.teacher);
  if (!value.room.empty()) obj["room"] = toJsonValue(value.room);
  if (!value.color.empty()) obj["color"] = toJsonValue(value.color);
  if (!value.memo.empty()) obj["memo"] = toJsonValue(value.memo);
  if (!value.entry_id.empty()) obj["entryId"] = toJsonValue(value.entry_id);
  if (!value.change_id.empty()) obj["changeId"] = toJsonValue(value.change_id);
  if (!value.other_date.empty()) obj["otherDate"] = toJsonValue(value.other_date);
  if (value.other_period != 0) obj["otherPeriod"] = toJsonValue(value.other_period);
  if (value.original_subject) obj["originalSubject"] = toJsonValue(*value.original_subject);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::ScheduledClass& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("period")) fromJsonValue(json["period"], out.period);
  if (json.contains("startsAt")) fromJsonValue(json["startsAt"], out.starts_at);
  if (json.contains("endsAt")) fromJsonValue(json["endsAt"], out.ends_at);
  if (json.contains("startMinute")) fromJsonValue(json["startMinute"], out.start_minute);
  if (json.contains("endMinute")) fromJsonValue(json["endMinute"], out.end_minute);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("teacher")) fromJsonValue(json["teacher"], out.teacher);
  if (json.contains("room")) fromJsonValue(json["room"], out.room);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
  if (json.contains("entryId")) fromJsonValue(json["entryId"], out.entry_id);
  if (json.contains("changeId")) fromJsonValue(json["changeId"], out.change_id);
  if (json.contains("otherDate")) fromJsonValue(json["otherDate"], out.other_date);
  if (json.contains("otherPeriod")) fromJsonValue(json["otherPeriod"], out.other_period);
  if (json.contains("originalSubject")) fromJsonValue(json["originalSubject"], out.original_subject);
}
inline bool operator==(const ::tokuly::school::v1::ScheduledClass& a, const ::tokuly::school::v1::ScheduledClass& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::ScheduledClass& a, const ::tokuly::school::v1::ScheduledClass& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SchoolEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::school::v1::SchoolEvent::Oneof_event_session>(&value.event)) {
    if (alt->value) obj["session"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::school::v1::SchoolEvent::Oneof_event_friend_studying>(&value.event)) {
    if (alt->value) obj["friendStudying"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::school::v1::SchoolEvent::Oneof_event_cheer>(&value.event)) {
    if (alt->value) obj["cheer"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::school::v1::SchoolEvent::Oneof_event_room_invitation>(&value.event)) {
    if (alt->value) obj["roomInvitation"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::school::v1::SchoolEvent::Oneof_event_room_left>(&value.event)) {
    if (alt->value) obj["roomLeft"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::school::v1::SchoolEvent::Oneof_event_room_timer>(&value.event)) {
    if (alt->value) obj["roomTimer"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::school::v1::SchoolEvent::Oneof_event_room_member_joined>(&value.event)) {
    if (alt->value) obj["roomMemberJoined"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::school::v1::SchoolEvent::Oneof_event_room_member_left>(&value.event)) {
    if (alt->value) obj["roomMemberLeft"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::school::v1::SchoolEvent::Oneof_event_room_member_updated>(&value.event)) {
    if (alt->value) obj["roomMemberUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::school::v1::SchoolEvent::Oneof_event_room_reaction>(&value.event)) {
    if (alt->value) obj["roomReaction"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::school::v1::SchoolEvent::Oneof_event_room_updated>(&value.event)) {
    if (alt->value) obj["roomUpdated"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::school::v1::SchoolEvent::Oneof_event_room_closed>(&value.event)) {
    if (alt->value) obj["roomClosed"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SchoolEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("session")) {
    auto tmp = std::make_unique<::tokuly::school::v1::StudySession>();
    fromJsonValue(json["session"], *tmp);
    out.event = ::tokuly::school::v1::SchoolEvent::Oneof_event_session{std::move(tmp)};
  }
  if (json.contains("friendStudying")) {
    auto tmp = std::make_unique<::tokuly::school::v1::FriendStudying>();
    fromJsonValue(json["friendStudying"], *tmp);
    out.event = ::tokuly::school::v1::SchoolEvent::Oneof_event_friend_studying{std::move(tmp)};
  }
  if (json.contains("cheer")) {
    auto tmp = std::make_unique<::tokuly::school::v1::StudyCheer>();
    fromJsonValue(json["cheer"], *tmp);
    out.event = ::tokuly::school::v1::SchoolEvent::Oneof_event_cheer{std::move(tmp)};
  }
  if (json.contains("roomInvitation")) {
    auto tmp = std::make_unique<::tokuly::school::v1::StudyRoom>();
    fromJsonValue(json["roomInvitation"], *tmp);
    out.event = ::tokuly::school::v1::SchoolEvent::Oneof_event_room_invitation{std::move(tmp)};
  }
  if (json.contains("roomLeft")) {
    auto tmp = std::make_unique<::tokuly::school::v1::RoomLeft>();
    fromJsonValue(json["roomLeft"], *tmp);
    out.event = ::tokuly::school::v1::SchoolEvent::Oneof_event_room_left{std::move(tmp)};
  }
  if (json.contains("roomTimer")) {
    auto tmp = std::make_unique<::tokuly::school::v1::TimerSnapshot>();
    fromJsonValue(json["roomTimer"], *tmp);
    out.event = ::tokuly::school::v1::SchoolEvent::Oneof_event_room_timer{std::move(tmp)};
  }
  if (json.contains("roomMemberJoined")) {
    auto tmp = std::make_unique<::tokuly::school::v1::RoomMember>();
    fromJsonValue(json["roomMemberJoined"], *tmp);
    out.event = ::tokuly::school::v1::SchoolEvent::Oneof_event_room_member_joined{std::move(tmp)};
  }
  if (json.contains("roomMemberLeft")) {
    auto tmp = std::make_unique<::tokuly::school::v1::RoomMemberLeft>();
    fromJsonValue(json["roomMemberLeft"], *tmp);
    out.event = ::tokuly::school::v1::SchoolEvent::Oneof_event_room_member_left{std::move(tmp)};
  }
  if (json.contains("roomMemberUpdated")) {
    auto tmp = std::make_unique<::tokuly::school::v1::RoomMember>();
    fromJsonValue(json["roomMemberUpdated"], *tmp);
    out.event = ::tokuly::school::v1::SchoolEvent::Oneof_event_room_member_updated{std::move(tmp)};
  }
  if (json.contains("roomReaction")) {
    auto tmp = std::make_unique<::tokuly::school::v1::RoomReactionSent>();
    fromJsonValue(json["roomReaction"], *tmp);
    out.event = ::tokuly::school::v1::SchoolEvent::Oneof_event_room_reaction{std::move(tmp)};
  }
  if (json.contains("roomUpdated")) {
    auto tmp = std::make_unique<::tokuly::school::v1::StudyRoom>();
    fromJsonValue(json["roomUpdated"], *tmp);
    out.event = ::tokuly::school::v1::SchoolEvent::Oneof_event_room_updated{std::move(tmp)};
  }
  if (json.contains("roomClosed")) {
    auto tmp = std::make_unique<::tokuly::school::v1::RoomClosed>();
    fromJsonValue(json["roomClosed"], *tmp);
    out.event = ::tokuly::school::v1::SchoolEvent::Oneof_event_room_closed{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::school::v1::SchoolEvent& a, const ::tokuly::school::v1::SchoolEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::SchoolEvent& a, const ::tokuly::school::v1::SchoolEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SchoolSettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.class_soon_minutes != 0) obj["classSoonMinutes"] = toJsonValue(value.class_soon_minutes);
  if (static_cast<int32_t>(value.study_visibility) != 0) obj["studyVisibility"] = toJsonValue(value.study_visibility);
  if (value.share_study_activity != 0) obj["shareStudyActivity"] = toJsonValue(value.share_study_activity);
  if (value.join_ranking != 0) obj["joinRanking"] = toJsonValue(value.join_ranking);
  if (value.cheer_notifications != 0) obj["cheerNotifications"] = toJsonValue(value.cheer_notifications);
  if (value.daily_goal_minutes != 0) obj["dailyGoalMinutes"] = toJsonValue(value.daily_goal_minutes);
  if (value.pomodoro) obj["pomodoro"] = toJsonValue(*value.pomodoro);
  if (value.assignment_reminders != 0) obj["assignmentReminders"] = toJsonValue(value.assignment_reminders);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SchoolSettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("classSoonMinutes")) fromJsonValue(json["classSoonMinutes"], out.class_soon_minutes);
  if (json.contains("studyVisibility")) fromJsonValue(json["studyVisibility"], out.study_visibility);
  if (json.contains("shareStudyActivity")) fromJsonValue(json["shareStudyActivity"], out.share_study_activity);
  if (json.contains("joinRanking")) fromJsonValue(json["joinRanking"], out.join_ranking);
  if (json.contains("cheerNotifications")) fromJsonValue(json["cheerNotifications"], out.cheer_notifications);
  if (json.contains("dailyGoalMinutes")) fromJsonValue(json["dailyGoalMinutes"], out.daily_goal_minutes);
  if (json.contains("pomodoro")) fromJsonValue(json["pomodoro"], out.pomodoro);
  if (json.contains("assignmentReminders")) fromJsonValue(json["assignmentReminders"], out.assignment_reminders);
}
inline bool operator==(const ::tokuly::school::v1::SchoolSettings& a, const ::tokuly::school::v1::SchoolSettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::SchoolSettings& a, const ::tokuly::school::v1::SchoolSettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SendStudyRoomReactionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.reaction) != 0) obj["reaction"] = toJsonValue(value.reaction);
  if (!value.to_user_id.empty()) obj["toUserId"] = toJsonValue(value.to_user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SendStudyRoomReactionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reaction")) fromJsonValue(json["reaction"], out.reaction);
  if (json.contains("toUserId")) fromJsonValue(json["toUserId"], out.to_user_id);
}
inline bool operator==(const ::tokuly::school::v1::SendStudyRoomReactionRequest& a, const ::tokuly::school::v1::SendStudyRoomReactionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::SendStudyRoomReactionRequest& a, const ::tokuly::school::v1::SendStudyRoomReactionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SendStudyRoomReactionResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SendStudyRoomReactionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::SendStudyRoomReactionResponse& a, const ::tokuly::school::v1::SendStudyRoomReactionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::SendStudyRoomReactionResponse& a, const ::tokuly::school::v1::SendStudyRoomReactionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SetExamResultRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.exam_subject_id.empty()) obj["examSubjectId"] = toJsonValue(value.exam_subject_id);
  if (value.result) obj["result"] = toJsonValue(*value.result);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SetExamResultRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("examSubjectId")) fromJsonValue(json["examSubjectId"], out.exam_subject_id);
  if (json.contains("result")) fromJsonValue(json["result"], out.result);
}
inline bool operator==(const ::tokuly::school::v1::SetExamResultRequest& a, const ::tokuly::school::v1::SetExamResultRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::SetExamResultRequest& a, const ::tokuly::school::v1::SetExamResultRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SetExamResultResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.exam_subject) obj["examSubject"] = toJsonValue(*value.exam_subject);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SetExamResultResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("examSubject")) fromJsonValue(json["examSubject"], out.exam_subject);
}
inline bool operator==(const ::tokuly::school::v1::SetExamResultResponse& a, const ::tokuly::school::v1::SetExamResultResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::SetExamResultResponse& a, const ::tokuly::school::v1::SetExamResultResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SetStudyRoomSubjectRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.subject_id.empty()) obj["subjectId"] = toJsonValue(value.subject_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SetStudyRoomSubjectRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subjectId")) fromJsonValue(json["subjectId"], out.subject_id);
}
inline bool operator==(const ::tokuly::school::v1::SetStudyRoomSubjectRequest& a, const ::tokuly::school::v1::SetStudyRoomSubjectRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::SetStudyRoomSubjectRequest& a, const ::tokuly::school::v1::SetStudyRoomSubjectRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SetStudyRoomSubjectResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.session) obj["session"] = toJsonValue(*value.session);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SetStudyRoomSubjectResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
}
inline bool operator==(const ::tokuly::school::v1::SetStudyRoomSubjectResponse& a, const ::tokuly::school::v1::SetStudyRoomSubjectResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::SetStudyRoomSubjectResponse& a, const ::tokuly::school::v1::SetStudyRoomSubjectResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SkipStudyPhaseRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SkipStudyPhaseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::SkipStudyPhaseRequest& a, const ::tokuly::school::v1::SkipStudyPhaseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::SkipStudyPhaseRequest& a, const ::tokuly::school::v1::SkipStudyPhaseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SkipStudyPhaseResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.session) obj["session"] = toJsonValue(*value.session);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SkipStudyPhaseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
}
inline bool operator==(const ::tokuly::school::v1::SkipStudyPhaseResponse& a, const ::tokuly::school::v1::SkipStudyPhaseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::SkipStudyPhaseResponse& a, const ::tokuly::school::v1::SkipStudyPhaseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StartStudySessionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.mode) != 0) obj["mode"] = toJsonValue(value.mode);
  if (value.pomodoro) obj["pomodoro"] = toJsonValue(*value.pomodoro);
  if (!value.subject_id.empty()) obj["subjectId"] = toJsonValue(value.subject_id);
  if (!value.memo.empty()) obj["memo"] = toJsonValue(value.memo);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StartStudySessionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("mode")) fromJsonValue(json["mode"], out.mode);
  if (json.contains("pomodoro")) fromJsonValue(json["pomodoro"], out.pomodoro);
  if (json.contains("subjectId")) fromJsonValue(json["subjectId"], out.subject_id);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
}
inline bool operator==(const ::tokuly::school::v1::StartStudySessionRequest& a, const ::tokuly::school::v1::StartStudySessionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::StartStudySessionRequest& a, const ::tokuly::school::v1::StartStudySessionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StartStudySessionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.session) obj["session"] = toJsonValue(*value.session);
  if (value.heartbeat_interval_seconds != 0) obj["heartbeatIntervalSeconds"] = toJsonValue(value.heartbeat_interval_seconds);
  if (value.idle_timeout_seconds != 0) obj["idleTimeoutSeconds"] = toJsonValue(value.idle_timeout_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StartStudySessionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
  if (json.contains("heartbeatIntervalSeconds")) fromJsonValue(json["heartbeatIntervalSeconds"], out.heartbeat_interval_seconds);
  if (json.contains("idleTimeoutSeconds")) fromJsonValue(json["idleTimeoutSeconds"], out.idle_timeout_seconds);
}
inline bool operator==(const ::tokuly::school::v1::StartStudySessionResponse& a, const ::tokuly::school::v1::StartStudySessionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::StartStudySessionResponse& a, const ::tokuly::school::v1::StartStudySessionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StopStudySessionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.memo) obj["memo"] = toJsonValue(*value.memo);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StopStudySessionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
}
inline bool operator==(const ::tokuly::school::v1::StopStudySessionRequest& a, const ::tokuly::school::v1::StopStudySessionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::StopStudySessionRequest& a, const ::tokuly::school::v1::StopStudySessionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StopStudySessionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.session) obj["session"] = toJsonValue(*value.session);
  if (value.progress) obj["progress"] = toJsonValue(*value.progress);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StopStudySessionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
  if (json.contains("progress")) fromJsonValue(json["progress"], out.progress);
}
inline bool operator==(const ::tokuly::school::v1::StopStudySessionResponse& a, const ::tokuly::school::v1::StopStudySessionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::StopStudySessionResponse& a, const ::tokuly::school::v1::StopStudySessionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StudyCheer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.from) obj["from"] = toJsonValue(*value.from);
  if (!value.session_id.empty()) obj["sessionId"] = toJsonValue(value.session_id);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StudyCheer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("sessionId")) fromJsonValue(json["sessionId"], out.session_id);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::school::v1::StudyCheer& a, const ::tokuly::school::v1::StudyCheer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::StudyCheer& a, const ::tokuly::school::v1::StudyCheer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StudyProgress& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.today_seconds != 0) obj["todaySeconds"] = toJsonValue(value.today_seconds);
  if (value.goal_minutes != 0) obj["goalMinutes"] = toJsonValue(value.goal_minutes);
  if (value.goal_reached != 0) obj["goalReached"] = toJsonValue(value.goal_reached);
  if (value.streak_days != 0) obj["streakDays"] = toJsonValue(value.streak_days);
  if (value.longest_streak_days != 0) obj["longestStreakDays"] = toJsonValue(value.longest_streak_days);
  if (value.week_seconds != 0) obj["weekSeconds"] = toJsonValue(value.week_seconds);
  if (value.total_seconds != 0) obj["totalSeconds"] = toJsonValue(value.total_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StudyProgress& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("todaySeconds")) fromJsonValue(json["todaySeconds"], out.today_seconds);
  if (json.contains("goalMinutes")) fromJsonValue(json["goalMinutes"], out.goal_minutes);
  if (json.contains("goalReached")) fromJsonValue(json["goalReached"], out.goal_reached);
  if (json.contains("streakDays")) fromJsonValue(json["streakDays"], out.streak_days);
  if (json.contains("longestStreakDays")) fromJsonValue(json["longestStreakDays"], out.longest_streak_days);
  if (json.contains("weekSeconds")) fromJsonValue(json["weekSeconds"], out.week_seconds);
  if (json.contains("totalSeconds")) fromJsonValue(json["totalSeconds"], out.total_seconds);
}
inline bool operator==(const ::tokuly::school::v1::StudyProgress& a, const ::tokuly::school::v1::StudyProgress& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::StudyProgress& a, const ::tokuly::school::v1::StudyProgress& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StudyRoom& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (value.host) obj["host"] = toJsonValue(*value.host);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (value.timer) obj["timer"] = toJsonValue(*value.timer);
  if (value.member_count != 0) obj["memberCount"] = toJsonValue(value.member_count);
  if (value.member_cap != 0) obj["memberCap"] = toJsonValue(value.member_cap);
  if (!value.members.empty()) obj["members"] = toJsonValue(value.members);
  if (value.joined != 0) obj["joined"] = toJsonValue(value.joined);
  if (value.host_present != 0) obj["hostPresent"] = toJsonValue(value.host_present);
  if (value.invited != 0) obj["invited"] = toJsonValue(value.invited);
  if (!value.invitees.empty()) obj["invitees"] = toJsonValue(value.invitees);
  if (!value.topic.empty()) obj["topic"] = toJsonValue(value.topic);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.closed_at.seconds != 0 || value.closed_at.nanos != 0) obj["closedAt"] = toJsonValue(value.closed_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StudyRoom& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("host")) fromJsonValue(json["host"], out.host);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("timer")) fromJsonValue(json["timer"], out.timer);
  if (json.contains("memberCount")) fromJsonValue(json["memberCount"], out.member_count);
  if (json.contains("memberCap")) fromJsonValue(json["memberCap"], out.member_cap);
  if (json.contains("members")) fromJsonValue(json["members"], out.members);
  if (json.contains("joined")) fromJsonValue(json["joined"], out.joined);
  if (json.contains("hostPresent")) fromJsonValue(json["hostPresent"], out.host_present);
  if (json.contains("invited")) fromJsonValue(json["invited"], out.invited);
  if (json.contains("invitees")) fromJsonValue(json["invitees"], out.invitees);
  if (json.contains("topic")) fromJsonValue(json["topic"], out.topic);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("closedAt")) fromJsonValue(json["closedAt"], out.closed_at);
}
inline bool operator==(const ::tokuly::school::v1::StudyRoom& a, const ::tokuly::school::v1::StudyRoom& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::StudyRoom& a, const ::tokuly::school::v1::StudyRoom& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StudySession& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (static_cast<int32_t>(value.source) != 0) obj["source"] = toJsonValue(value.source);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.memo.empty()) obj["memo"] = toJsonValue(value.memo);
  if (value.started_at.seconds != 0 || value.started_at.nanos != 0) obj["startedAt"] = toJsonValue(value.started_at);
  if (value.ended_at.seconds != 0 || value.ended_at.nanos != 0) obj["endedAt"] = toJsonValue(value.ended_at);
  if (value.studied_seconds != 0) obj["studiedSeconds"] = toJsonValue(value.studied_seconds);
  if (value.timer) obj["timer"] = toJsonValue(*value.timer);
  if (!value.room_id.empty()) obj["roomId"] = toJsonValue(value.room_id);
  if (value.auto_stopped != 0) obj["autoStopped"] = toJsonValue(value.auto_stopped);
  if (value.cheer_count != 0) obj["cheerCount"] = toJsonValue(value.cheer_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StudySession& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
  if (json.contains("startedAt")) fromJsonValue(json["startedAt"], out.started_at);
  if (json.contains("endedAt")) fromJsonValue(json["endedAt"], out.ended_at);
  if (json.contains("studiedSeconds")) fromJsonValue(json["studiedSeconds"], out.studied_seconds);
  if (json.contains("timer")) fromJsonValue(json["timer"], out.timer);
  if (json.contains("roomId")) fromJsonValue(json["roomId"], out.room_id);
  if (json.contains("autoStopped")) fromJsonValue(json["autoStopped"], out.auto_stopped);
  if (json.contains("cheerCount")) fromJsonValue(json["cheerCount"], out.cheer_count);
}
inline bool operator==(const ::tokuly::school::v1::StudySession& a, const ::tokuly::school::v1::StudySession& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::StudySession& a, const ::tokuly::school::v1::StudySession& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::StudyingFriend& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.session_id.empty()) obj["sessionId"] = toJsonValue(value.session_id);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (value.started_at.seconds != 0 || value.started_at.nanos != 0) obj["startedAt"] = toJsonValue(value.started_at);
  if (value.studied_seconds != 0) obj["studiedSeconds"] = toJsonValue(value.studied_seconds);
  if (static_cast<int32_t>(value.phase) != 0) obj["phase"] = toJsonValue(value.phase);
  if (!value.room_id.empty()) obj["roomId"] = toJsonValue(value.room_id);
  if (!value.room_title.empty()) obj["roomTitle"] = toJsonValue(value.room_title);
  if (value.server_time.seconds != 0 || value.server_time.nanos != 0) obj["serverTime"] = toJsonValue(value.server_time);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::StudyingFriend& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("sessionId")) fromJsonValue(json["sessionId"], out.session_id);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("startedAt")) fromJsonValue(json["startedAt"], out.started_at);
  if (json.contains("studiedSeconds")) fromJsonValue(json["studiedSeconds"], out.studied_seconds);
  if (json.contains("phase")) fromJsonValue(json["phase"], out.phase);
  if (json.contains("roomId")) fromJsonValue(json["roomId"], out.room_id);
  if (json.contains("roomTitle")) fromJsonValue(json["roomTitle"], out.room_title);
  if (json.contains("serverTime")) fromJsonValue(json["serverTime"], out.server_time);
}
inline bool operator==(const ::tokuly::school::v1::StudyingFriend& a, const ::tokuly::school::v1::StudyingFriend& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::StudyingFriend& a, const ::tokuly::school::v1::StudyingFriend& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::Subject& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.short_name.empty()) obj["shortName"] = toJsonValue(value.short_name);
  if (!value.color.empty()) obj["color"] = toJsonValue(value.color);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.teacher.empty()) obj["teacher"] = toJsonValue(value.teacher);
  if (!value.room.empty()) obj["room"] = toJsonValue(value.room);
  if (value.archived != 0) obj["archived"] = toJsonValue(value.archived);
  if (value.timestamps) obj["timestamps"] = toJsonValue(*value.timestamps);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::Subject& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("shortName")) fromJsonValue(json["shortName"], out.short_name);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("teacher")) fromJsonValue(json["teacher"], out.teacher);
  if (json.contains("room")) fromJsonValue(json["room"], out.room);
  if (json.contains("archived")) fromJsonValue(json["archived"], out.archived);
  if (json.contains("timestamps")) fromJsonValue(json["timestamps"], out.timestamps);
}
inline bool operator==(const ::tokuly::school::v1::Subject& a, const ::tokuly::school::v1::Subject& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::Subject& a, const ::tokuly::school::v1::Subject& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SubjectLabel& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.color.empty()) obj["color"] = toJsonValue(value.color);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SubjectLabel& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
}
inline bool operator==(const ::tokuly::school::v1::SubjectLabel& a, const ::tokuly::school::v1::SubjectLabel& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::SubjectLabel& a, const ::tokuly::school::v1::SubjectLabel& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::SubjectTotal& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (value.seconds != 0) obj["seconds"] = toJsonValue(value.seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::SubjectTotal& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("seconds")) fromJsonValue(json["seconds"], out.seconds);
}
inline bool operator==(const ::tokuly::school::v1::SubjectTotal& a, const ::tokuly::school::v1::SubjectTotal& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::SubjectTotal& a, const ::tokuly::school::v1::SubjectTotal& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::Term& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.owner_id.empty()) obj["ownerId"] = toJsonValue(value.owner_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.start_date.empty()) obj["startDate"] = toJsonValue(value.start_date);
  if (!value.end_date.empty()) obj["endDate"] = toJsonValue(value.end_date);
  if (value.current != 0) obj["current"] = toJsonValue(value.current);
  if (value.layout) obj["layout"] = toJsonValue(*value.layout);
  if (value.alternating_weeks != 0) obj["alternatingWeeks"] = toJsonValue(value.alternating_weeks);
  if (!value.week_a_date.empty()) obj["weekADate"] = toJsonValue(value.week_a_date);
  if (value.observe_public_holidays != 0) obj["observePublicHolidays"] = toJsonValue(value.observe_public_holidays);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (!value.shared_with.empty()) obj["sharedWith"] = toJsonValue(value.shared_with);
  if (value.copied_from) obj["copiedFrom"] = toJsonValue(*value.copied_from);
  if (value.entry_count != 0) obj["entryCount"] = toJsonValue(value.entry_count);
  if (value.timestamps) obj["timestamps"] = toJsonValue(*value.timestamps);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::Term& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("ownerId")) fromJsonValue(json["ownerId"], out.owner_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
  if (json.contains("current")) fromJsonValue(json["current"], out.current);
  if (json.contains("layout")) fromJsonValue(json["layout"], out.layout);
  if (json.contains("alternatingWeeks")) fromJsonValue(json["alternatingWeeks"], out.alternating_weeks);
  if (json.contains("weekADate")) fromJsonValue(json["weekADate"], out.week_a_date);
  if (json.contains("observePublicHolidays")) fromJsonValue(json["observePublicHolidays"], out.observe_public_holidays);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("sharedWith")) fromJsonValue(json["sharedWith"], out.shared_with);
  if (json.contains("copiedFrom")) fromJsonValue(json["copiedFrom"], out.copied_from);
  if (json.contains("entryCount")) fromJsonValue(json["entryCount"], out.entry_count);
  if (json.contains("timestamps")) fromJsonValue(json["timestamps"], out.timestamps);
}
inline bool operator==(const ::tokuly::school::v1::Term& a, const ::tokuly::school::v1::Term& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::Term& a, const ::tokuly::school::v1::Term& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::TimerSnapshot& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.mode) != 0) obj["mode"] = toJsonValue(value.mode);
  if (value.pomodoro) obj["pomodoro"] = toJsonValue(*value.pomodoro);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (static_cast<int32_t>(value.phase) != 0) obj["phase"] = toJsonValue(value.phase);
  if (value.round != 0) obj["round"] = toJsonValue(value.round);
  if (value.phase_started_at.seconds != 0 || value.phase_started_at.nanos != 0) obj["phaseStartedAt"] = toJsonValue(value.phase_started_at);
  if (value.phase_ends_at.seconds != 0 || value.phase_ends_at.nanos != 0) obj["phaseEndsAt"] = toJsonValue(value.phase_ends_at);
  if (value.phase_remaining_seconds != 0) obj["phaseRemainingSeconds"] = toJsonValue(value.phase_remaining_seconds);
  if (value.elapsed_seconds != 0) obj["elapsedSeconds"] = toJsonValue(value.elapsed_seconds);
  if (value.server_time.seconds != 0 || value.server_time.nanos != 0) obj["serverTime"] = toJsonValue(value.server_time);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimerSnapshot& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("mode")) fromJsonValue(json["mode"], out.mode);
  if (json.contains("pomodoro")) fromJsonValue(json["pomodoro"], out.pomodoro);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("phase")) fromJsonValue(json["phase"], out.phase);
  if (json.contains("round")) fromJsonValue(json["round"], out.round);
  if (json.contains("phaseStartedAt")) fromJsonValue(json["phaseStartedAt"], out.phase_started_at);
  if (json.contains("phaseEndsAt")) fromJsonValue(json["phaseEndsAt"], out.phase_ends_at);
  if (json.contains("phaseRemainingSeconds")) fromJsonValue(json["phaseRemainingSeconds"], out.phase_remaining_seconds);
  if (json.contains("elapsedSeconds")) fromJsonValue(json["elapsedSeconds"], out.elapsed_seconds);
  if (json.contains("serverTime")) fromJsonValue(json["serverTime"], out.server_time);
}
inline bool operator==(const ::tokuly::school::v1::TimerSnapshot& a, const ::tokuly::school::v1::TimerSnapshot& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::TimerSnapshot& a, const ::tokuly::school::v1::TimerSnapshot& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::TimetableChange& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.term_id.empty()) obj["termId"] = toJsonValue(value.term_id);
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.period != 0) obj["period"] = toJsonValue(value.period);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.teacher.empty()) obj["teacher"] = toJsonValue(value.teacher);
  if (!value.room.empty()) obj["room"] = toJsonValue(value.room);
  if (!value.memo.empty()) obj["memo"] = toJsonValue(value.memo);
  if (!value.to_date.empty()) obj["toDate"] = toJsonValue(value.to_date);
  if (value.to_period != 0) obj["toPeriod"] = toJsonValue(value.to_period);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimetableChange& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("termId")) fromJsonValue(json["termId"], out.term_id);
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("period")) fromJsonValue(json["period"], out.period);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("teacher")) fromJsonValue(json["teacher"], out.teacher);
  if (json.contains("room")) fromJsonValue(json["room"], out.room);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
  if (json.contains("toDate")) fromJsonValue(json["toDate"], out.to_date);
  if (json.contains("toPeriod")) fromJsonValue(json["toPeriod"], out.to_period);
}
inline bool operator==(const ::tokuly::school::v1::TimetableChange& a, const ::tokuly::school::v1::TimetableChange& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::TimetableChange& a, const ::tokuly::school::v1::TimetableChange& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::TimetableDay& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (static_cast<int32_t>(value.weekday) != 0) obj["weekday"] = toJsonValue(value.weekday);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.term_id.empty()) obj["termId"] = toJsonValue(value.term_id);
  if (!value.term_name.empty()) obj["termName"] = toJsonValue(value.term_name);
  if (!value.label.empty()) obj["label"] = toJsonValue(value.label);
  if (static_cast<int32_t>(value.week_pattern) != 0) obj["weekPattern"] = toJsonValue(value.week_pattern);
  if (static_cast<int32_t>(value.follows_weekday) != 0) obj["followsWeekday"] = toJsonValue(value.follows_weekday);
  if (!value.classes.empty()) obj["classes"] = toJsonValue(value.classes);
  if (!value.periods.empty()) obj["periods"] = toJsonValue(value.periods);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimetableDay& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("weekday")) fromJsonValue(json["weekday"], out.weekday);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("termId")) fromJsonValue(json["termId"], out.term_id);
  if (json.contains("termName")) fromJsonValue(json["termName"], out.term_name);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
  if (json.contains("weekPattern")) fromJsonValue(json["weekPattern"], out.week_pattern);
  if (json.contains("followsWeekday")) fromJsonValue(json["followsWeekday"], out.follows_weekday);
  if (json.contains("classes")) fromJsonValue(json["classes"], out.classes);
  if (json.contains("periods")) fromJsonValue(json["periods"], out.periods);
}
inline bool operator==(const ::tokuly::school::v1::TimetableDay& a, const ::tokuly::school::v1::TimetableDay& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::TimetableDay& a, const ::tokuly::school::v1::TimetableDay& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::TimetableEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.term_id.empty()) obj["termId"] = toJsonValue(value.term_id);
  if (static_cast<int32_t>(value.weekday) != 0) obj["weekday"] = toJsonValue(value.weekday);
  if (value.period != 0) obj["period"] = toJsonValue(value.period);
  if (static_cast<int32_t>(value.week_pattern) != 0) obj["weekPattern"] = toJsonValue(value.week_pattern);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.teacher.empty()) obj["teacher"] = toJsonValue(value.teacher);
  if (!value.room.empty()) obj["room"] = toJsonValue(value.room);
  if (!value.color.empty()) obj["color"] = toJsonValue(value.color);
  if (!value.memo.empty()) obj["memo"] = toJsonValue(value.memo);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimetableEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("termId")) fromJsonValue(json["termId"], out.term_id);
  if (json.contains("weekday")) fromJsonValue(json["weekday"], out.weekday);
  if (json.contains("period")) fromJsonValue(json["period"], out.period);
  if (json.contains("weekPattern")) fromJsonValue(json["weekPattern"], out.week_pattern);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("teacher")) fromJsonValue(json["teacher"], out.teacher);
  if (json.contains("room")) fromJsonValue(json["room"], out.room);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
}
inline bool operator==(const ::tokuly::school::v1::TimetableEntry& a, const ::tokuly::school::v1::TimetableEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::TimetableEntry& a, const ::tokuly::school::v1::TimetableEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::TimetableEntryInput& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.weekday) != 0) obj["weekday"] = toJsonValue(value.weekday);
  if (value.period != 0) obj["period"] = toJsonValue(value.period);
  if (static_cast<int32_t>(value.week_pattern) != 0) obj["weekPattern"] = toJsonValue(value.week_pattern);
  if (!value.subject_id.empty()) obj["subjectId"] = toJsonValue(value.subject_id);
  if (!value.teacher.empty()) obj["teacher"] = toJsonValue(value.teacher);
  if (!value.room.empty()) obj["room"] = toJsonValue(value.room);
  if (!value.color.empty()) obj["color"] = toJsonValue(value.color);
  if (!value.memo.empty()) obj["memo"] = toJsonValue(value.memo);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::TimetableEntryInput& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("weekday")) fromJsonValue(json["weekday"], out.weekday);
  if (json.contains("period")) fromJsonValue(json["period"], out.period);
  if (json.contains("weekPattern")) fromJsonValue(json["weekPattern"], out.week_pattern);
  if (json.contains("subjectId")) fromJsonValue(json["subjectId"], out.subject_id);
  if (json.contains("teacher")) fromJsonValue(json["teacher"], out.teacher);
  if (json.contains("room")) fromJsonValue(json["room"], out.room);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
}
inline bool operator==(const ::tokuly::school::v1::TimetableEntryInput& a, const ::tokuly::school::v1::TimetableEntryInput& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::TimetableEntryInput& a, const ::tokuly::school::v1::TimetableEntryInput& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UninviteFromStudyRoomRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.room_id.empty()) obj["roomId"] = toJsonValue(value.room_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UninviteFromStudyRoomRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("roomId")) fromJsonValue(json["roomId"], out.room_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::school::v1::UninviteFromStudyRoomRequest& a, const ::tokuly::school::v1::UninviteFromStudyRoomRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UninviteFromStudyRoomRequest& a, const ::tokuly::school::v1::UninviteFromStudyRoomRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UninviteFromStudyRoomResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UninviteFromStudyRoomResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::school::v1::UninviteFromStudyRoomResponse& a, const ::tokuly::school::v1::UninviteFromStudyRoomResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UninviteFromStudyRoomResponse& a, const ::tokuly::school::v1::UninviteFromStudyRoomResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateAssignmentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.assignment_id.empty()) obj["assignmentId"] = toJsonValue(value.assignment_id);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.subject_id) obj["subjectId"] = toJsonValue(*value.subject_id);
  if (value.due_at.seconds != 0 || value.due_at.nanos != 0) obj["dueAt"] = toJsonValue(value.due_at);
  if (value.memo) obj["memo"] = toJsonValue(*value.memo);
  if (value.done) obj["done"] = toJsonValue(*value.done);
  if (value.remind) obj["remind"] = toJsonValue(*value.remind);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateAssignmentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assignmentId")) fromJsonValue(json["assignmentId"], out.assignment_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("subjectId")) fromJsonValue(json["subjectId"], out.subject_id);
  if (json.contains("dueAt")) fromJsonValue(json["dueAt"], out.due_at);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
  if (json.contains("done")) fromJsonValue(json["done"], out.done);
  if (json.contains("remind")) fromJsonValue(json["remind"], out.remind);
}
inline bool operator==(const ::tokuly::school::v1::UpdateAssignmentRequest& a, const ::tokuly::school::v1::UpdateAssignmentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UpdateAssignmentRequest& a, const ::tokuly::school::v1::UpdateAssignmentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateAssignmentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.assignment) obj["assignment"] = toJsonValue(*value.assignment);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateAssignmentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("assignment")) fromJsonValue(json["assignment"], out.assignment);
}
inline bool operator==(const ::tokuly::school::v1::UpdateAssignmentResponse& a, const ::tokuly::school::v1::UpdateAssignmentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UpdateAssignmentResponse& a, const ::tokuly::school::v1::UpdateAssignmentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateExamRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.exam_id.empty()) obj["examId"] = toJsonValue(value.exam_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.start_date) obj["startDate"] = toJsonValue(*value.start_date);
  if (value.end_date) obj["endDate"] = toJsonValue(*value.end_date);
  if (value.show_on_profile) obj["showOnProfile"] = toJsonValue(*value.show_on_profile);
  if (value.memo) obj["memo"] = toJsonValue(*value.memo);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateExamRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("examId")) fromJsonValue(json["examId"], out.exam_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
  if (json.contains("showOnProfile")) fromJsonValue(json["showOnProfile"], out.show_on_profile);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
}
inline bool operator==(const ::tokuly::school::v1::UpdateExamRequest& a, const ::tokuly::school::v1::UpdateExamRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UpdateExamRequest& a, const ::tokuly::school::v1::UpdateExamRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateExamResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.exam) obj["exam"] = toJsonValue(*value.exam);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateExamResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("exam")) fromJsonValue(json["exam"], out.exam);
}
inline bool operator==(const ::tokuly::school::v1::UpdateExamResponse& a, const ::tokuly::school::v1::UpdateExamResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UpdateExamResponse& a, const ::tokuly::school::v1::UpdateExamResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateSchoolSettingsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.class_soon_minutes) obj["classSoonMinutes"] = toJsonValue(*value.class_soon_minutes);
  if (value.study_visibility) obj["studyVisibility"] = toJsonValue(*value.study_visibility);
  if (value.share_study_activity) obj["shareStudyActivity"] = toJsonValue(*value.share_study_activity);
  if (value.join_ranking) obj["joinRanking"] = toJsonValue(*value.join_ranking);
  if (value.cheer_notifications) obj["cheerNotifications"] = toJsonValue(*value.cheer_notifications);
  if (value.daily_goal_minutes) obj["dailyGoalMinutes"] = toJsonValue(*value.daily_goal_minutes);
  if (value.pomodoro) obj["pomodoro"] = toJsonValue(*value.pomodoro);
  if (value.assignment_reminders) obj["assignmentReminders"] = toJsonValue(*value.assignment_reminders);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateSchoolSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("classSoonMinutes")) fromJsonValue(json["classSoonMinutes"], out.class_soon_minutes);
  if (json.contains("studyVisibility")) fromJsonValue(json["studyVisibility"], out.study_visibility);
  if (json.contains("shareStudyActivity")) fromJsonValue(json["shareStudyActivity"], out.share_study_activity);
  if (json.contains("joinRanking")) fromJsonValue(json["joinRanking"], out.join_ranking);
  if (json.contains("cheerNotifications")) fromJsonValue(json["cheerNotifications"], out.cheer_notifications);
  if (json.contains("dailyGoalMinutes")) fromJsonValue(json["dailyGoalMinutes"], out.daily_goal_minutes);
  if (json.contains("pomodoro")) fromJsonValue(json["pomodoro"], out.pomodoro);
  if (json.contains("assignmentReminders")) fromJsonValue(json["assignmentReminders"], out.assignment_reminders);
}
inline bool operator==(const ::tokuly::school::v1::UpdateSchoolSettingsRequest& a, const ::tokuly::school::v1::UpdateSchoolSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UpdateSchoolSettingsRequest& a, const ::tokuly::school::v1::UpdateSchoolSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateSchoolSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateSchoolSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::school::v1::UpdateSchoolSettingsResponse& a, const ::tokuly::school::v1::UpdateSchoolSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UpdateSchoolSettingsResponse& a, const ::tokuly::school::v1::UpdateSchoolSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateStudyRoomRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.room_id.empty()) obj["roomId"] = toJsonValue(value.room_id);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (value.member_cap) obj["memberCap"] = toJsonValue(*value.member_cap);
  if (static_cast<int32_t>(value.mode) != 0) obj["mode"] = toJsonValue(value.mode);
  if (value.pomodoro) obj["pomodoro"] = toJsonValue(*value.pomodoro);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateStudyRoomRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("roomId")) fromJsonValue(json["roomId"], out.room_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("memberCap")) fromJsonValue(json["memberCap"], out.member_cap);
  if (json.contains("mode")) fromJsonValue(json["mode"], out.mode);
  if (json.contains("pomodoro")) fromJsonValue(json["pomodoro"], out.pomodoro);
}
inline bool operator==(const ::tokuly::school::v1::UpdateStudyRoomRequest& a, const ::tokuly::school::v1::UpdateStudyRoomRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UpdateStudyRoomRequest& a, const ::tokuly::school::v1::UpdateStudyRoomRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateStudyRoomResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.room) obj["room"] = toJsonValue(*value.room);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateStudyRoomResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("room")) fromJsonValue(json["room"], out.room);
}
inline bool operator==(const ::tokuly::school::v1::UpdateStudyRoomResponse& a, const ::tokuly::school::v1::UpdateStudyRoomResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UpdateStudyRoomResponse& a, const ::tokuly::school::v1::UpdateStudyRoomResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateStudySessionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.session_id.empty()) obj["sessionId"] = toJsonValue(value.session_id);
  if (value.subject_id) obj["subjectId"] = toJsonValue(*value.subject_id);
  if (value.memo) obj["memo"] = toJsonValue(*value.memo);
  if (value.started_at.seconds != 0 || value.started_at.nanos != 0) obj["startedAt"] = toJsonValue(value.started_at);
  if (value.ended_at.seconds != 0 || value.ended_at.nanos != 0) obj["endedAt"] = toJsonValue(value.ended_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateStudySessionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sessionId")) fromJsonValue(json["sessionId"], out.session_id);
  if (json.contains("subjectId")) fromJsonValue(json["subjectId"], out.subject_id);
  if (json.contains("memo")) fromJsonValue(json["memo"], out.memo);
  if (json.contains("startedAt")) fromJsonValue(json["startedAt"], out.started_at);
  if (json.contains("endedAt")) fromJsonValue(json["endedAt"], out.ended_at);
}
inline bool operator==(const ::tokuly::school::v1::UpdateStudySessionRequest& a, const ::tokuly::school::v1::UpdateStudySessionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UpdateStudySessionRequest& a, const ::tokuly::school::v1::UpdateStudySessionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateStudySessionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.session) obj["session"] = toJsonValue(*value.session);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateStudySessionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("session")) fromJsonValue(json["session"], out.session);
}
inline bool operator==(const ::tokuly::school::v1::UpdateStudySessionResponse& a, const ::tokuly::school::v1::UpdateStudySessionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UpdateStudySessionResponse& a, const ::tokuly::school::v1::UpdateStudySessionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateSubjectRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.subject_id.empty()) obj["subjectId"] = toJsonValue(value.subject_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.short_name) obj["shortName"] = toJsonValue(*value.short_name);
  if (value.color) obj["color"] = toJsonValue(*value.color);
  if (value.emoji) obj["emoji"] = toJsonValue(*value.emoji);
  if (value.teacher) obj["teacher"] = toJsonValue(*value.teacher);
  if (value.room) obj["room"] = toJsonValue(*value.room);
  if (value.archived) obj["archived"] = toJsonValue(*value.archived);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateSubjectRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subjectId")) fromJsonValue(json["subjectId"], out.subject_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("shortName")) fromJsonValue(json["shortName"], out.short_name);
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("teacher")) fromJsonValue(json["teacher"], out.teacher);
  if (json.contains("room")) fromJsonValue(json["room"], out.room);
  if (json.contains("archived")) fromJsonValue(json["archived"], out.archived);
}
inline bool operator==(const ::tokuly::school::v1::UpdateSubjectRequest& a, const ::tokuly::school::v1::UpdateSubjectRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UpdateSubjectRequest& a, const ::tokuly::school::v1::UpdateSubjectRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateSubjectResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateSubjectResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
}
inline bool operator==(const ::tokuly::school::v1::UpdateSubjectResponse& a, const ::tokuly::school::v1::UpdateSubjectResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UpdateSubjectResponse& a, const ::tokuly::school::v1::UpdateSubjectResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateTermRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.term_id.empty()) obj["termId"] = toJsonValue(value.term_id);
  if (value.name) obj["name"] = toJsonValue(*value.name);
  if (value.start_date) obj["startDate"] = toJsonValue(*value.start_date);
  if (value.end_date) obj["endDate"] = toJsonValue(*value.end_date);
  if (value.layout) obj["layout"] = toJsonValue(*value.layout);
  if (value.alternating_weeks) obj["alternatingWeeks"] = toJsonValue(*value.alternating_weeks);
  if (value.week_a_date) obj["weekADate"] = toJsonValue(*value.week_a_date);
  if (value.observe_public_holidays) obj["observePublicHolidays"] = toJsonValue(*value.observe_public_holidays);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (value.shared_with) obj["sharedWith"] = toJsonValue(*value.shared_with);
  if (value.current) obj["current"] = toJsonValue(*value.current);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateTermRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("termId")) fromJsonValue(json["termId"], out.term_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("startDate")) fromJsonValue(json["startDate"], out.start_date);
  if (json.contains("endDate")) fromJsonValue(json["endDate"], out.end_date);
  if (json.contains("layout")) fromJsonValue(json["layout"], out.layout);
  if (json.contains("alternatingWeeks")) fromJsonValue(json["alternatingWeeks"], out.alternating_weeks);
  if (json.contains("weekADate")) fromJsonValue(json["weekADate"], out.week_a_date);
  if (json.contains("observePublicHolidays")) fromJsonValue(json["observePublicHolidays"], out.observe_public_holidays);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("sharedWith")) fromJsonValue(json["sharedWith"], out.shared_with);
  if (json.contains("current")) fromJsonValue(json["current"], out.current);
}
inline bool operator==(const ::tokuly::school::v1::UpdateTermRequest& a, const ::tokuly::school::v1::UpdateTermRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UpdateTermRequest& a, const ::tokuly::school::v1::UpdateTermRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UpdateTermResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.term) obj["term"] = toJsonValue(*value.term);
  if (value.removed_entry_count != 0) obj["removedEntryCount"] = toJsonValue(value.removed_entry_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UpdateTermResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("term")) fromJsonValue(json["term"], out.term);
  if (json.contains("removedEntryCount")) fromJsonValue(json["removedEntryCount"], out.removed_entry_count);
}
inline bool operator==(const ::tokuly::school::v1::UpdateTermResponse& a, const ::tokuly::school::v1::UpdateTermResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UpdateTermResponse& a, const ::tokuly::school::v1::UpdateTermResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::school::v1::UserIdList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::school::v1::UserIdList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::school::v1::UserIdList& a, const ::tokuly::school::v1::UserIdList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::school::v1::UserIdList& a, const ::tokuly::school::v1::UserIdList& b) { return !(a == b); }

}  // namespace v1
}  // namespace school
}  // namespace tokuly

