// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/admin/v1/admin.proto), generator cpp-generate/1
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
#include "tokuly/generated/types_identity.hpp"

namespace tokuly {
namespace admin {
namespace v1 {
struct AddCaseNoteRequest;
struct AddCaseNoteResponse;
struct AdminUser;
struct Announcement;
struct AssignCaseRequest;
struct AssignCaseResponse;
struct AuditEntry;
struct CaseNote;
struct CaseReport;
struct CaseSubject;
struct ConsumerStats;
struct ContentCount;
struct CreateAnnouncementRequest;
struct CreateAnnouncementResponse;
struct CreateFlagRequest;
struct CreateFlagResponse;
struct DeadLetter;
struct DeleteAnnouncementRequest;
struct DeleteAnnouncementResponse;
struct DeleteFlagRequest;
struct DeleteFlagResponse;
struct DependencyStatus;
struct EvaluateFlagsRequest;
struct EvaluateFlagsResponse;
struct ExportServerSettingsRequest;
struct ExportServerSettingsResponse;
struct FeatureFlag;
struct FlagEvaluation;
struct GetAnnouncementRequest;
struct GetAnnouncementResponse;
struct GetCaseRequest;
struct GetCaseResponse;
struct GetManagedAnnouncementRequest;
struct GetManagedAnnouncementResponse;
struct GetReportedProfileRequest;
struct GetReportedProfileResponse;
struct GetServerStatsRequest;
struct GetServerStatsResponse;
struct GetUserRequest;
struct GetUserResponse;
struct ListAnnouncementsRequest;
struct ListAnnouncementsResponse;
struct ListAuditLogRequest;
struct ListAuditLogResponse;
struct ListCaseReportsRequest;
struct ListCaseReportsResponse;
struct ListCasesRequest;
struct ListCasesResponse;
struct ListDeadLettersRequest;
struct ListDeadLettersResponse;
struct ListFlagsRequest;
struct ListFlagsResponse;
struct ListManagedAnnouncementsRequest;
struct ListManagedAnnouncementsResponse;
struct ListModerationActionsRequest;
struct ListModerationActionsResponse;
struct ListServerSettingChangesRequest;
struct ListServerSettingChangesResponse;
struct ListServerSettingsRequest;
struct ListServerSettingsResponse;
struct LocalizedText;
struct ManagedAnnouncement;
struct ModerationAction;
struct ModerationCase;
struct ModerationStats;
struct PublishAnnouncementRequest;
struct PublishAnnouncementResponse;
struct QueueStats;
struct RedriveDeadLettersRequest;
struct RedriveDeadLettersResponse;
struct ReopenCaseRequest;
struct ReopenCaseResponse;
struct ResolveCaseRequest;
struct ResolveCaseResponse;
struct RevokeUserSessionsRequest;
struct RevokeUserSessionsResponse;
struct SearchUsersRequest;
struct SearchUsersResponse;
struct ServerSetting;
struct ServerSettingChange;
struct SetUserRolesRequest;
struct SetUserRolesResponse;
struct SetUserVerifiedRequest;
struct SetUserVerifiedResponse;
struct StreamStats;
struct SuspendUserRequest;
struct SuspendUserResponse;
struct Suspension;
struct TakedownContentRequest;
struct TakedownContentResponse;
struct UnpublishAnnouncementRequest;
struct UnpublishAnnouncementResponse;
struct UnsuspendUserRequest;
struct UnsuspendUserResponse;
struct UpdateAnnouncementRequest;
struct UpdateAnnouncementResponse;
struct UpdateFlagRequest;
struct UpdateFlagResponse;
struct UpdateServerSettingRequest;
struct UpdateServerSettingResponse;
struct UserModerationSummary;
struct UserStats;
struct WarnUserRequest;
struct WarnUserResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class AccountState : int32_t {
  ACCOUNT_STATE_UNSPECIFIED = 0,
  ACCOUNT_STATE_ACTIVE = 1,
  ACCOUNT_STATE_SUSPENDED = 2,
  ACCOUNT_STATE_DELETION_SCHEDULED = 3,
  ACCOUNT_STATE_DELETED = 4,
};

enum class AnnouncementCategory : int32_t {
  ANNOUNCEMENT_CATEGORY_UNSPECIFIED = 0,
  ANNOUNCEMENT_CATEGORY_UPDATE = 1,
  ANNOUNCEMENT_CATEGORY_MAINTENANCE = 2,
  ANNOUNCEMENT_CATEGORY_EVENT = 3,
  ANNOUNCEMENT_CATEGORY_IMPORTANT = 4,
};

enum class AnnouncementStatus : int32_t {
  ANNOUNCEMENT_STATUS_UNSPECIFIED = 0,
  ANNOUNCEMENT_STATUS_DRAFT = 1,
  ANNOUNCEMENT_STATUS_SCHEDULED = 2,
  ANNOUNCEMENT_STATUS_PUBLISHED = 3,
};

enum class AssigneeFilter : int32_t {
  ASSIGNEE_FILTER_UNSPECIFIED = 0,
  ASSIGNEE_FILTER_MINE = 1,
  ASSIGNEE_FILTER_UNASSIGNED = 2,
};

enum class CaseSort : int32_t {
  CASE_SORT_UNSPECIFIED = 0,
  CASE_SORT_OLDEST = 1,
  CASE_SORT_MOST_REPORTED = 2,
};

enum class CaseStatus : int32_t {
  CASE_STATUS_UNSPECIFIED = 0,
  CASE_STATUS_OPEN = 1,
  CASE_STATUS_RESOLVED = 2,
};

enum class FlagDecision : int32_t {
  FLAG_DECISION_UNSPECIFIED = 0,
  FLAG_DECISION_ALLOW_LISTED = 1,
  FLAG_DECISION_DISABLED = 2,
  FLAG_DECISION_EVERYONE = 3,
  FLAG_DECISION_IN_ROLLOUT = 4,
  FLAG_DECISION_OUT_OF_ROLLOUT = 5,
};

enum class ModerationActionKind : int32_t {
  MODERATION_ACTION_KIND_UNSPECIFIED = 0,
  MODERATION_ACTION_KIND_DISMISS = 1,
  MODERATION_ACTION_KIND_REMOVE_CONTENT = 2,
  MODERATION_ACTION_KIND_WARN = 3,
  MODERATION_ACTION_KIND_SUSPEND = 4,
  MODERATION_ACTION_KIND_BAN = 5,
  MODERATION_ACTION_KIND_UNSUSPEND = 6,
};

enum class ReportCategory : int32_t {
  REPORT_CATEGORY_UNSPECIFIED = 0,
  REPORT_CATEGORY_SPAM = 1,
  REPORT_CATEGORY_HARASSMENT = 2,
  REPORT_CATEGORY_HATE = 3,
  REPORT_CATEGORY_SEXUAL = 4,
  REPORT_CATEGORY_VIOLENCE = 5,
  REPORT_CATEGORY_SELF_HARM = 6,
  REPORT_CATEGORY_ILLEGAL = 7,
  REPORT_CATEGORY_IMPERSONATION = 8,
  REPORT_CATEGORY_COPYRIGHT = 9,
  REPORT_CATEGORY_OTHER = 10,
};

enum class ServerProcess : int32_t {
  SERVER_PROCESS_UNSPECIFIED = 0,
  SERVER_PROCESS_API = 1,
  SERVER_PROCESS_REALTIME = 2,
  SERVER_PROCESS_WORKER = 3,
};

enum class ServerSettingKind : int32_t {
  SERVER_SETTING_KIND_UNSPECIFIED = 0,
  SERVER_SETTING_KIND_BOOL = 1,
  SERVER_SETTING_KIND_INTEGER = 2,
  SERVER_SETTING_KIND_NUMBER = 3,
  SERVER_SETTING_KIND_TEXT = 4,
  SERVER_SETTING_KIND_LIST = 5,
};

enum class ServerSettingLock : int32_t {
  SERVER_SETTING_LOCK_UNSPECIFIED = 0,
  SERVER_SETTING_LOCK_NONE = 1,
  SERVER_SETTING_LOCK_FILE_ONLY = 2,
  SERVER_SETTING_LOCK_OVERRIDDEN = 3,
  SERVER_SETTING_LOCK_MANAGED_ELSEWHERE = 4,
};

enum class ServerSettingSource : int32_t {
  SERVER_SETTING_SOURCE_UNSPECIFIED = 0,
  SERVER_SETTING_SOURCE_DEFAULT = 1,
  SERVER_SETTING_SOURCE_CONSOLE = 2,
  SERVER_SETTING_SOURCE_FILE = 3,
  SERVER_SETTING_SOURCE_ENVIRONMENT = 4,
  SERVER_SETTING_SOURCE_COMMAND_LINE = 5,
};

struct AddCaseNoteRequest {
  std::string case_id{};
  std::string body{};
};

struct AddCaseNoteResponse {
  std::unique_ptr<::tokuly::admin::v1::CaseNote> note;
};

struct AdminUser {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string email{};
  bool email_verified{};
  std::vector<std::string> roles;
  ::tokuly::admin::v1::AccountState state{};
  std::unique_ptr<::tokuly::admin::v1::Suspension> suspension;
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp deletion_scheduled_at{};
  ::tokuly::Timestamp deleted_at{};
  ::tokuly::Timestamp last_active_at{};
  int32_t active_session_count{};
  std::string locale{};
};

struct Announcement {
  std::string id{};
  ::tokuly::admin::v1::AnnouncementCategory category{};
  std::string title{};
  std::string summary{};
  std::string body{};
  std::unique_ptr<::tokuly::common::v1::Image> image;
  bool pinned{};
  ::tokuly::Timestamp published_at{};
  std::string locale{};
};

struct AssignCaseRequest {
  std::string case_id{};
  std::string assignee_id{};
  bool unassign{};
};

struct AssignCaseResponse {
  std::unique_ptr<::tokuly::admin::v1::ModerationCase> moderation_case;
};

struct AuditEntry {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> actor;
  std::string action{};
  std::string target_type{};
  std::string target_id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> target_user;
  bool target_withheld{};
  std::string reason{};
  std::string before_json{};
  std::string after_json{};
  std::string ip{};
  ::tokuly::Timestamp created_at{};
};

struct CaseNote {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> author;
  std::string body{};
  ::tokuly::Timestamp created_at{};
};

struct CaseReport {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> reporter;
  ::tokuly::admin::v1::ReportCategory category{};
  std::string text{};
  ::tokuly::Timestamp created_at{};
};

struct CaseSubject {
  std::string title{};
  std::string path{};
};

struct ConsumerStats {
  std::string name{};
  int64_t pending{};
  int64_t ack_pending{};
  int64_t redelivered{};
};

struct ContentCount {
  std::string name{};
  int64_t count{};
  bool approximate{};
};

struct CreateAnnouncementRequest {
  ::tokuly::admin::v1::AnnouncementCategory category{};
  std::unique_ptr<::tokuly::admin::v1::LocalizedText> title;
  std::unique_ptr<::tokuly::admin::v1::LocalizedText> summary;
  std::unique_ptr<::tokuly::admin::v1::LocalizedText> body;
  std::unique_ptr<::tokuly::common::v1::Image> image;
  bool pinned{};
};

struct CreateAnnouncementResponse {
  std::unique_ptr<::tokuly::admin::v1::ManagedAnnouncement> announcement;
};

struct CreateFlagRequest {
  std::string name{};
  std::string description{};
  bool enabled{};
  std::optional<int32_t> rollout_percent;
  std::vector<std::string> allow_user_ids;
};

struct CreateFlagResponse {
  std::unique_ptr<::tokuly::admin::v1::FeatureFlag> flag;
};

struct DeadLetter {
  int64_t sequence{};
  std::string consumer{};
  std::string subject{};
  std::string error{};
  int64_t deliveries{};
  ::tokuly::Timestamp died_at{};
  std::string event_id{};
  ::tokuly::Timestamp occurred_at{};
};

struct DeleteAnnouncementRequest {
  std::string id{};
};

struct DeleteAnnouncementResponse {
};

struct DeleteFlagRequest {
  std::string name{};
};

struct DeleteFlagResponse {
};

struct DependencyStatus {
  std::string name{};
  bool reachable{};
  int64_t latency_ms{};
  std::string detail{};
};

struct EvaluateFlagsRequest {
  std::string user_id{};
};

struct EvaluateFlagsResponse {
  std::vector<std::unique_ptr<::tokuly::admin::v1::FlagEvaluation>> evaluations;
};

struct ExportServerSettingsRequest {
};

struct ExportServerSettingsResponse {
  std::string toml{};
};

struct FeatureFlag {
  std::string name{};
  std::string description{};
  bool enabled{};
  int32_t rollout_percent{};
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> allow_users;
  ::tokuly::Timestamp updated_at{};
};

struct FlagEvaluation {
  std::string name{};
  bool on{};
  ::tokuly::admin::v1::FlagDecision decision{};
};

struct GetAnnouncementRequest {
  std::string id{};
  std::string locale{};
};

struct GetAnnouncementResponse {
  std::unique_ptr<::tokuly::admin::v1::Announcement> announcement;
};

struct GetCaseRequest {
  std::string case_id{};
};

struct GetCaseResponse {
  std::unique_ptr<::tokuly::admin::v1::ModerationCase> moderation_case;
  std::vector<std::unique_ptr<::tokuly::admin::v1::CaseReport>> reports;
  std::vector<std::unique_ptr<::tokuly::admin::v1::CaseNote>> notes;
  std::vector<std::unique_ptr<::tokuly::admin::v1::ModerationAction>> actions;
  std::unique_ptr<::tokuly::admin::v1::UserModerationSummary> owner_record;
};

struct GetManagedAnnouncementRequest {
  std::string id{};
};

struct GetManagedAnnouncementResponse {
  std::unique_ptr<::tokuly::admin::v1::ManagedAnnouncement> announcement;
};

struct GetReportedProfileRequest {
  std::string case_id{};
};

struct GetReportedProfileResponse {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::unique_ptr<::tokuly::identity::v1::ProfileExtras> extras;
};

struct GetServerStatsRequest {
};

struct GetServerStatsResponse {
  std::unique_ptr<::tokuly::admin::v1::UserStats> users;
  std::vector<std::unique_ptr<::tokuly::admin::v1::ContentCount>> content;
  std::unique_ptr<::tokuly::admin::v1::ModerationStats> moderation;
  std::unique_ptr<::tokuly::admin::v1::QueueStats> queues;
  std::vector<std::unique_ptr<::tokuly::admin::v1::DependencyStatus>> dependencies;
  ::tokuly::Timestamp generated_at{};
};

struct GetUserRequest {
  std::string user_id{};
};

struct GetUserResponse {
  std::unique_ptr<::tokuly::admin::v1::AdminUser> user;
  std::unique_ptr<::tokuly::admin::v1::UserModerationSummary> moderation;
  std::vector<std::unique_ptr<::tokuly::admin::v1::ModerationAction>> recent_actions;
};

struct ListAnnouncementsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  std::string locale{};
  ::tokuly::admin::v1::AnnouncementCategory category{};
};

struct ListAnnouncementsResponse {
  std::vector<std::unique_ptr<::tokuly::admin::v1::Announcement>> announcements;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListAuditLogRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  std::string actor_id{};
  std::string action{};
  std::string target_type{};
  std::string target_id{};
  std::string target_user_id{};
  ::tokuly::Timestamp since{};
  ::tokuly::Timestamp until{};
};

struct ListAuditLogResponse {
  std::vector<std::unique_ptr<::tokuly::admin::v1::AuditEntry>> entries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListCaseReportsRequest {
  std::string case_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListCaseReportsResponse {
  std::vector<std::unique_ptr<::tokuly::admin::v1::CaseReport>> reports;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListCasesRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  ::tokuly::admin::v1::CaseStatus status{};
  ::tokuly::admin::v1::AssigneeFilter assignee{};
  std::string assignee_id{};
  ::tokuly::common::v1::SubjectType subject_type{};
  ::tokuly::admin::v1::ReportCategory category{};
  std::string owner_id{};
  ::tokuly::admin::v1::CaseSort sort{};
};

struct ListCasesResponse {
  std::vector<std::unique_ptr<::tokuly::admin::v1::ModerationCase>> cases;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListDeadLettersRequest {
  std::string consumer_prefix{};
  int32_t limit{};
};

struct ListDeadLettersResponse {
  std::vector<std::unique_ptr<::tokuly::admin::v1::DeadLetter>> letters;
  int64_t total{};
};

struct ListFlagsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  std::string query{};
};

struct ListFlagsResponse {
  std::vector<std::unique_ptr<::tokuly::admin::v1::FeatureFlag>> flags;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListManagedAnnouncementsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  ::tokuly::admin::v1::AnnouncementStatus status{};
};

struct ListManagedAnnouncementsResponse {
  std::vector<std::unique_ptr<::tokuly::admin::v1::ManagedAnnouncement>> announcements;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListModerationActionsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  std::string user_id{};
  std::string moderator_id{};
  ::tokuly::admin::v1::ModerationActionKind kind{};
  std::string case_id{};
};

struct ListModerationActionsResponse {
  std::vector<std::unique_ptr<::tokuly::admin::v1::ModerationAction>> actions;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListServerSettingChangesRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  std::string section{};
  std::string key{};
};

struct ListServerSettingChangesResponse {
  std::vector<std::unique_ptr<::tokuly::admin::v1::ServerSettingChange>> changes;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListServerSettingsRequest {
};

struct ListServerSettingsResponse {
  std::vector<std::unique_ptr<::tokuly::admin::v1::ServerSetting>> settings;
  std::string file_path{};
};

struct LocalizedText {
  std::string ja{};
  std::string en{};
};

struct ManagedAnnouncement {
  std::string id{};
  ::tokuly::admin::v1::AnnouncementCategory category{};
  std::unique_ptr<::tokuly::admin::v1::LocalizedText> title;
  std::unique_ptr<::tokuly::admin::v1::LocalizedText> summary;
  std::unique_ptr<::tokuly::admin::v1::LocalizedText> body;
  std::unique_ptr<::tokuly::common::v1::Image> image;
  bool pinned{};
  ::tokuly::admin::v1::AnnouncementStatus status{};
  ::tokuly::Timestamp published_at{};
  bool notify_users{};
  ::tokuly::Timestamp notified_at{};
  int32_t notified_count{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> author;
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
};

struct ModerationAction {
  std::string id{};
  ::tokuly::admin::v1::ModerationActionKind kind{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> moderator;
  std::unique_ptr<::tokuly::common::v1::UserSummary> target_user;
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  std::string subject_title{};
  std::string case_id{};
  std::string reason{};
  std::string note{};
  ::tokuly::Timestamp expires_at{};
  ::tokuly::Timestamp created_at{};
  bool target_withheld{};
};

struct ModerationCase {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  std::string subject_title{};
  std::string subject_path{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> subject_owner;
  ::tokuly::admin::v1::CaseStatus status{};
  int32_t report_count{};
  std::vector<::tokuly::admin::v1::ReportCategory> categories;
  std::unique_ptr<::tokuly::common::v1::UserSummary> assignee;
  ::tokuly::Timestamp assigned_at{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp last_reported_at{};
  ::tokuly::admin::v1::ModerationActionKind resolution{};
  bool content_removed{};
  std::string resolution_reason{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> resolved_by;
  ::tokuly::Timestamp resolved_at{};
  bool owner_withheld{};
  bool conflict_of_interest{};
  bool about_you{};
  std::string reported_content{};
  std::unique_ptr<::tokuly::admin::v1::CaseSubject> current_subject;
};

struct ModerationStats {
  int64_t open_cases{};
  int64_t unassigned_cases{};
  int64_t reports_24h{};
  int64_t resolved_7d{};
  ::tokuly::Timestamp oldest_open_case_at{};
};

struct PublishAnnouncementRequest {
  std::string id{};
  ::tokuly::Timestamp publish_at{};
  bool notify_users{};
};

struct PublishAnnouncementResponse {
  std::unique_ptr<::tokuly::admin::v1::ManagedAnnouncement> announcement;
};

struct QueueStats {
  int64_t outbox_pending{};
  int64_t outbox_oldest_age_seconds{};
  std::vector<std::unique_ptr<::tokuly::admin::v1::StreamStats>> streams;
};

struct RedriveDeadLettersRequest {
  std::string consumer_prefix{};
};

struct RedriveDeadLettersResponse {
  int64_t sent{};
  int64_t failed{};
};

struct ReopenCaseRequest {
  std::string case_id{};
  std::string note{};
};

struct ReopenCaseResponse {
  std::unique_ptr<::tokuly::admin::v1::ModerationCase> moderation_case;
};

struct ResolveCaseRequest {
  std::string case_id{};
  ::tokuly::admin::v1::ModerationActionKind action{};
  bool remove_content{};
  std::string reason{};
  std::string note{};
  int64_t suspension_seconds{};
};

struct ResolveCaseResponse {
  std::unique_ptr<::tokuly::admin::v1::ModerationCase> moderation_case;
  std::vector<std::unique_ptr<::tokuly::admin::v1::ModerationAction>> actions;
};

struct RevokeUserSessionsRequest {
  std::string user_id{};
  std::string note{};
};

struct RevokeUserSessionsResponse {
  int32_t revoked_count{};
};

struct SearchUsersRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  std::string query{};
  ::tokuly::admin::v1::AccountState state{};
  std::string role{};
  bool verified_only{};
};

struct SearchUsersResponse {
  std::vector<std::unique_ptr<::tokuly::admin::v1::AdminUser>> users;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ServerSetting {
  std::string section{};
  std::string key{};
  std::string env{};
  std::string description{};
  ::tokuly::admin::v1::ServerSettingKind kind{};
  std::vector<std::string> choices;
  std::optional<std::string> default_value;
  std::optional<std::string> value;
  ::tokuly::admin::v1::ServerSettingSource source{};
  bool secret{};
  bool secret_set{};
  std::string secret_last4{};
  ::tokuly::admin::v1::ServerSettingLock lock{};
  std::string managed_at{};
  bool live{};
  std::vector<::tokuly::admin::v1::ServerProcess> processes;
  bool restart_pending{};
  std::optional<std::string> console_value;
  bool console_secret_set{};
  std::string console_rejected{};
};

struct ServerSettingChange {
  std::string id{};
  std::string section{};
  std::string key{};
  std::optional<std::string> old_value;
  std::optional<std::string> new_value;
  bool secret{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> actor;
  ::tokuly::Timestamp changed_at{};
};

struct SetUserRolesRequest {
  std::string user_id{};
  std::vector<std::string> roles;
  std::string note{};
};

struct SetUserRolesResponse {
  std::unique_ptr<::tokuly::admin::v1::AdminUser> user;
};

struct SetUserVerifiedRequest {
  std::string user_id{};
  bool verified{};
  std::string note{};
};

struct SetUserVerifiedResponse {
  std::unique_ptr<::tokuly::admin::v1::AdminUser> user;
};

struct StreamStats {
  std::string name{};
  int64_t messages{};
  int64_t bytes{};
  std::vector<std::unique_ptr<::tokuly::admin::v1::ConsumerStats>> consumers;
};

struct SuspendUserRequest {
  std::string user_id{};
  std::string reason{};
  std::string note{};
  bool permanent{};
  int64_t suspension_seconds{};
};

struct SuspendUserResponse {
  std::unique_ptr<::tokuly::admin::v1::AdminUser> user;
  std::unique_ptr<::tokuly::admin::v1::ModerationAction> action;
};

struct Suspension {
  std::string id{};
  std::string reason{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> moderator;
  ::tokuly::Timestamp started_at{};
  ::tokuly::Timestamp expires_at{};
  bool permanent{};
  std::string case_id{};
};

struct TakedownContentRequest {
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  std::string reason{};
  std::string note{};
};

struct TakedownContentResponse {
  std::unique_ptr<::tokuly::admin::v1::ModerationAction> action;
  std::unique_ptr<::tokuly::admin::v1::ModerationCase> resolved_case;
};

struct UnpublishAnnouncementRequest {
  std::string id{};
};

struct UnpublishAnnouncementResponse {
  std::unique_ptr<::tokuly::admin::v1::ManagedAnnouncement> announcement;
};

struct UnsuspendUserRequest {
  std::string user_id{};
  std::string note{};
};

struct UnsuspendUserResponse {
  std::unique_ptr<::tokuly::admin::v1::AdminUser> user;
};

struct UpdateAnnouncementRequest {
  std::string id{};
  std::optional<::tokuly::admin::v1::AnnouncementCategory> category;
  std::unique_ptr<::tokuly::admin::v1::LocalizedText> title;
  std::unique_ptr<::tokuly::admin::v1::LocalizedText> summary;
  std::unique_ptr<::tokuly::admin::v1::LocalizedText> body;
  std::unique_ptr<::tokuly::common::v1::Image> image;
  bool clear_image{};
  std::optional<bool> pinned;
};

struct UpdateAnnouncementResponse {
  std::unique_ptr<::tokuly::admin::v1::ManagedAnnouncement> announcement;
};

struct UpdateFlagRequest {
  std::string name{};
  std::optional<std::string> description;
  std::optional<bool> enabled;
  std::optional<int32_t> rollout_percent;
  std::vector<std::string> add_allow_user_ids;
  std::vector<std::string> remove_allow_user_ids;
};

struct UpdateFlagResponse {
  std::unique_ptr<::tokuly::admin::v1::FeatureFlag> flag;
};

struct UpdateServerSettingRequest {
  std::string section{};
  std::string key{};
  std::string value{};
  bool reset{};
};

struct UpdateServerSettingResponse {
  std::unique_ptr<::tokuly::admin::v1::ServerSetting> setting;
};

struct UserModerationSummary {
  int32_t reports_received{};
  int32_t reports_filed{};
  int32_t open_cases{};
  int32_t warnings{};
  int32_t content_removals{};
  int32_t suspensions{};
};

struct UserStats {
  int64_t total{};
  int64_t new_today{};
  int64_t new_7d{};
  int64_t active_sessions{};
  int64_t active_today{};
  int64_t active_7d{};
  int64_t active_30d{};
  int64_t suspended{};
  int64_t deletion_scheduled{};
  int64_t verified{};
};

struct WarnUserRequest {
  std::string user_id{};
  std::string reason{};
  std::string note{};
};

struct WarnUserResponse {
  std::unique_ptr<::tokuly::admin::v1::ModerationAction> action;
};

inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::AccountState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AccountState& out);
inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::AnnouncementCategory value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AnnouncementCategory& out);
inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::AnnouncementStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AnnouncementStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::AssigneeFilter value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AssigneeFilter& out);
inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::CaseSort value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CaseSort& out);
inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::CaseStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CaseStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::FlagDecision value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::FlagDecision& out);
inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::ModerationActionKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ModerationActionKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::ReportCategory value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ReportCategory& out);
inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::ServerProcess value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ServerProcess& out);
inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::ServerSettingKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ServerSettingKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::ServerSettingLock value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ServerSettingLock& out);
inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::ServerSettingSource value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ServerSettingSource& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::AddCaseNoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AddCaseNoteRequest& out);
inline bool operator==(const ::tokuly::admin::v1::AddCaseNoteRequest& a, const ::tokuly::admin::v1::AddCaseNoteRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::AddCaseNoteRequest& a, const ::tokuly::admin::v1::AddCaseNoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::AddCaseNoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AddCaseNoteResponse& out);
inline bool operator==(const ::tokuly::admin::v1::AddCaseNoteResponse& a, const ::tokuly::admin::v1::AddCaseNoteResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::AddCaseNoteResponse& a, const ::tokuly::admin::v1::AddCaseNoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::AdminUser& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AdminUser& out);
inline bool operator==(const ::tokuly::admin::v1::AdminUser& a, const ::tokuly::admin::v1::AdminUser& b);
inline bool operator!=(const ::tokuly::admin::v1::AdminUser& a, const ::tokuly::admin::v1::AdminUser& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::Announcement& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::Announcement& out);
inline bool operator==(const ::tokuly::admin::v1::Announcement& a, const ::tokuly::admin::v1::Announcement& b);
inline bool operator!=(const ::tokuly::admin::v1::Announcement& a, const ::tokuly::admin::v1::Announcement& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::AssignCaseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AssignCaseRequest& out);
inline bool operator==(const ::tokuly::admin::v1::AssignCaseRequest& a, const ::tokuly::admin::v1::AssignCaseRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::AssignCaseRequest& a, const ::tokuly::admin::v1::AssignCaseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::AssignCaseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AssignCaseResponse& out);
inline bool operator==(const ::tokuly::admin::v1::AssignCaseResponse& a, const ::tokuly::admin::v1::AssignCaseResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::AssignCaseResponse& a, const ::tokuly::admin::v1::AssignCaseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::AuditEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AuditEntry& out);
inline bool operator==(const ::tokuly::admin::v1::AuditEntry& a, const ::tokuly::admin::v1::AuditEntry& b);
inline bool operator!=(const ::tokuly::admin::v1::AuditEntry& a, const ::tokuly::admin::v1::AuditEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::CaseNote& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CaseNote& out);
inline bool operator==(const ::tokuly::admin::v1::CaseNote& a, const ::tokuly::admin::v1::CaseNote& b);
inline bool operator!=(const ::tokuly::admin::v1::CaseNote& a, const ::tokuly::admin::v1::CaseNote& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::CaseReport& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CaseReport& out);
inline bool operator==(const ::tokuly::admin::v1::CaseReport& a, const ::tokuly::admin::v1::CaseReport& b);
inline bool operator!=(const ::tokuly::admin::v1::CaseReport& a, const ::tokuly::admin::v1::CaseReport& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::CaseSubject& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CaseSubject& out);
inline bool operator==(const ::tokuly::admin::v1::CaseSubject& a, const ::tokuly::admin::v1::CaseSubject& b);
inline bool operator!=(const ::tokuly::admin::v1::CaseSubject& a, const ::tokuly::admin::v1::CaseSubject& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ConsumerStats& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ConsumerStats& out);
inline bool operator==(const ::tokuly::admin::v1::ConsumerStats& a, const ::tokuly::admin::v1::ConsumerStats& b);
inline bool operator!=(const ::tokuly::admin::v1::ConsumerStats& a, const ::tokuly::admin::v1::ConsumerStats& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ContentCount& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ContentCount& out);
inline bool operator==(const ::tokuly::admin::v1::ContentCount& a, const ::tokuly::admin::v1::ContentCount& b);
inline bool operator!=(const ::tokuly::admin::v1::ContentCount& a, const ::tokuly::admin::v1::ContentCount& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::CreateAnnouncementRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CreateAnnouncementRequest& out);
inline bool operator==(const ::tokuly::admin::v1::CreateAnnouncementRequest& a, const ::tokuly::admin::v1::CreateAnnouncementRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::CreateAnnouncementRequest& a, const ::tokuly::admin::v1::CreateAnnouncementRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::CreateAnnouncementResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CreateAnnouncementResponse& out);
inline bool operator==(const ::tokuly::admin::v1::CreateAnnouncementResponse& a, const ::tokuly::admin::v1::CreateAnnouncementResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::CreateAnnouncementResponse& a, const ::tokuly::admin::v1::CreateAnnouncementResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::CreateFlagRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CreateFlagRequest& out);
inline bool operator==(const ::tokuly::admin::v1::CreateFlagRequest& a, const ::tokuly::admin::v1::CreateFlagRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::CreateFlagRequest& a, const ::tokuly::admin::v1::CreateFlagRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::CreateFlagResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CreateFlagResponse& out);
inline bool operator==(const ::tokuly::admin::v1::CreateFlagResponse& a, const ::tokuly::admin::v1::CreateFlagResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::CreateFlagResponse& a, const ::tokuly::admin::v1::CreateFlagResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::DeadLetter& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::DeadLetter& out);
inline bool operator==(const ::tokuly::admin::v1::DeadLetter& a, const ::tokuly::admin::v1::DeadLetter& b);
inline bool operator!=(const ::tokuly::admin::v1::DeadLetter& a, const ::tokuly::admin::v1::DeadLetter& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::DeleteAnnouncementRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::DeleteAnnouncementRequest& out);
inline bool operator==(const ::tokuly::admin::v1::DeleteAnnouncementRequest& a, const ::tokuly::admin::v1::DeleteAnnouncementRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::DeleteAnnouncementRequest& a, const ::tokuly::admin::v1::DeleteAnnouncementRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::DeleteAnnouncementResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::DeleteAnnouncementResponse& out);
inline bool operator==(const ::tokuly::admin::v1::DeleteAnnouncementResponse& a, const ::tokuly::admin::v1::DeleteAnnouncementResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::DeleteAnnouncementResponse& a, const ::tokuly::admin::v1::DeleteAnnouncementResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::DeleteFlagRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::DeleteFlagRequest& out);
inline bool operator==(const ::tokuly::admin::v1::DeleteFlagRequest& a, const ::tokuly::admin::v1::DeleteFlagRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::DeleteFlagRequest& a, const ::tokuly::admin::v1::DeleteFlagRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::DeleteFlagResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::DeleteFlagResponse& out);
inline bool operator==(const ::tokuly::admin::v1::DeleteFlagResponse& a, const ::tokuly::admin::v1::DeleteFlagResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::DeleteFlagResponse& a, const ::tokuly::admin::v1::DeleteFlagResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::DependencyStatus& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::DependencyStatus& out);
inline bool operator==(const ::tokuly::admin::v1::DependencyStatus& a, const ::tokuly::admin::v1::DependencyStatus& b);
inline bool operator!=(const ::tokuly::admin::v1::DependencyStatus& a, const ::tokuly::admin::v1::DependencyStatus& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::EvaluateFlagsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::EvaluateFlagsRequest& out);
inline bool operator==(const ::tokuly::admin::v1::EvaluateFlagsRequest& a, const ::tokuly::admin::v1::EvaluateFlagsRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::EvaluateFlagsRequest& a, const ::tokuly::admin::v1::EvaluateFlagsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::EvaluateFlagsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::EvaluateFlagsResponse& out);
inline bool operator==(const ::tokuly::admin::v1::EvaluateFlagsResponse& a, const ::tokuly::admin::v1::EvaluateFlagsResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::EvaluateFlagsResponse& a, const ::tokuly::admin::v1::EvaluateFlagsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ExportServerSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ExportServerSettingsRequest& out);
inline bool operator==(const ::tokuly::admin::v1::ExportServerSettingsRequest& a, const ::tokuly::admin::v1::ExportServerSettingsRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::ExportServerSettingsRequest& a, const ::tokuly::admin::v1::ExportServerSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ExportServerSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ExportServerSettingsResponse& out);
inline bool operator==(const ::tokuly::admin::v1::ExportServerSettingsResponse& a, const ::tokuly::admin::v1::ExportServerSettingsResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::ExportServerSettingsResponse& a, const ::tokuly::admin::v1::ExportServerSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::FeatureFlag& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::FeatureFlag& out);
inline bool operator==(const ::tokuly::admin::v1::FeatureFlag& a, const ::tokuly::admin::v1::FeatureFlag& b);
inline bool operator!=(const ::tokuly::admin::v1::FeatureFlag& a, const ::tokuly::admin::v1::FeatureFlag& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::FlagEvaluation& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::FlagEvaluation& out);
inline bool operator==(const ::tokuly::admin::v1::FlagEvaluation& a, const ::tokuly::admin::v1::FlagEvaluation& b);
inline bool operator!=(const ::tokuly::admin::v1::FlagEvaluation& a, const ::tokuly::admin::v1::FlagEvaluation& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetAnnouncementRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetAnnouncementRequest& out);
inline bool operator==(const ::tokuly::admin::v1::GetAnnouncementRequest& a, const ::tokuly::admin::v1::GetAnnouncementRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::GetAnnouncementRequest& a, const ::tokuly::admin::v1::GetAnnouncementRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetAnnouncementResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetAnnouncementResponse& out);
inline bool operator==(const ::tokuly::admin::v1::GetAnnouncementResponse& a, const ::tokuly::admin::v1::GetAnnouncementResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::GetAnnouncementResponse& a, const ::tokuly::admin::v1::GetAnnouncementResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetCaseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetCaseRequest& out);
inline bool operator==(const ::tokuly::admin::v1::GetCaseRequest& a, const ::tokuly::admin::v1::GetCaseRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::GetCaseRequest& a, const ::tokuly::admin::v1::GetCaseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetCaseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetCaseResponse& out);
inline bool operator==(const ::tokuly::admin::v1::GetCaseResponse& a, const ::tokuly::admin::v1::GetCaseResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::GetCaseResponse& a, const ::tokuly::admin::v1::GetCaseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetManagedAnnouncementRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetManagedAnnouncementRequest& out);
inline bool operator==(const ::tokuly::admin::v1::GetManagedAnnouncementRequest& a, const ::tokuly::admin::v1::GetManagedAnnouncementRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::GetManagedAnnouncementRequest& a, const ::tokuly::admin::v1::GetManagedAnnouncementRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetManagedAnnouncementResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetManagedAnnouncementResponse& out);
inline bool operator==(const ::tokuly::admin::v1::GetManagedAnnouncementResponse& a, const ::tokuly::admin::v1::GetManagedAnnouncementResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::GetManagedAnnouncementResponse& a, const ::tokuly::admin::v1::GetManagedAnnouncementResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetReportedProfileRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetReportedProfileRequest& out);
inline bool operator==(const ::tokuly::admin::v1::GetReportedProfileRequest& a, const ::tokuly::admin::v1::GetReportedProfileRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::GetReportedProfileRequest& a, const ::tokuly::admin::v1::GetReportedProfileRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetReportedProfileResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetReportedProfileResponse& out);
inline bool operator==(const ::tokuly::admin::v1::GetReportedProfileResponse& a, const ::tokuly::admin::v1::GetReportedProfileResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::GetReportedProfileResponse& a, const ::tokuly::admin::v1::GetReportedProfileResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetServerStatsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetServerStatsRequest& out);
inline bool operator==(const ::tokuly::admin::v1::GetServerStatsRequest& a, const ::tokuly::admin::v1::GetServerStatsRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::GetServerStatsRequest& a, const ::tokuly::admin::v1::GetServerStatsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetServerStatsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetServerStatsResponse& out);
inline bool operator==(const ::tokuly::admin::v1::GetServerStatsResponse& a, const ::tokuly::admin::v1::GetServerStatsResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::GetServerStatsResponse& a, const ::tokuly::admin::v1::GetServerStatsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetUserRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetUserRequest& out);
inline bool operator==(const ::tokuly::admin::v1::GetUserRequest& a, const ::tokuly::admin::v1::GetUserRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::GetUserRequest& a, const ::tokuly::admin::v1::GetUserRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetUserResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetUserResponse& out);
inline bool operator==(const ::tokuly::admin::v1::GetUserResponse& a, const ::tokuly::admin::v1::GetUserResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::GetUserResponse& a, const ::tokuly::admin::v1::GetUserResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListAnnouncementsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListAnnouncementsRequest& out);
inline bool operator==(const ::tokuly::admin::v1::ListAnnouncementsRequest& a, const ::tokuly::admin::v1::ListAnnouncementsRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::ListAnnouncementsRequest& a, const ::tokuly::admin::v1::ListAnnouncementsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListAnnouncementsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListAnnouncementsResponse& out);
inline bool operator==(const ::tokuly::admin::v1::ListAnnouncementsResponse& a, const ::tokuly::admin::v1::ListAnnouncementsResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::ListAnnouncementsResponse& a, const ::tokuly::admin::v1::ListAnnouncementsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListAuditLogRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListAuditLogRequest& out);
inline bool operator==(const ::tokuly::admin::v1::ListAuditLogRequest& a, const ::tokuly::admin::v1::ListAuditLogRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::ListAuditLogRequest& a, const ::tokuly::admin::v1::ListAuditLogRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListAuditLogResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListAuditLogResponse& out);
inline bool operator==(const ::tokuly::admin::v1::ListAuditLogResponse& a, const ::tokuly::admin::v1::ListAuditLogResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::ListAuditLogResponse& a, const ::tokuly::admin::v1::ListAuditLogResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListCaseReportsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListCaseReportsRequest& out);
inline bool operator==(const ::tokuly::admin::v1::ListCaseReportsRequest& a, const ::tokuly::admin::v1::ListCaseReportsRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::ListCaseReportsRequest& a, const ::tokuly::admin::v1::ListCaseReportsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListCaseReportsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListCaseReportsResponse& out);
inline bool operator==(const ::tokuly::admin::v1::ListCaseReportsResponse& a, const ::tokuly::admin::v1::ListCaseReportsResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::ListCaseReportsResponse& a, const ::tokuly::admin::v1::ListCaseReportsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListCasesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListCasesRequest& out);
inline bool operator==(const ::tokuly::admin::v1::ListCasesRequest& a, const ::tokuly::admin::v1::ListCasesRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::ListCasesRequest& a, const ::tokuly::admin::v1::ListCasesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListCasesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListCasesResponse& out);
inline bool operator==(const ::tokuly::admin::v1::ListCasesResponse& a, const ::tokuly::admin::v1::ListCasesResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::ListCasesResponse& a, const ::tokuly::admin::v1::ListCasesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListDeadLettersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListDeadLettersRequest& out);
inline bool operator==(const ::tokuly::admin::v1::ListDeadLettersRequest& a, const ::tokuly::admin::v1::ListDeadLettersRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::ListDeadLettersRequest& a, const ::tokuly::admin::v1::ListDeadLettersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListDeadLettersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListDeadLettersResponse& out);
inline bool operator==(const ::tokuly::admin::v1::ListDeadLettersResponse& a, const ::tokuly::admin::v1::ListDeadLettersResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::ListDeadLettersResponse& a, const ::tokuly::admin::v1::ListDeadLettersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListFlagsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListFlagsRequest& out);
inline bool operator==(const ::tokuly::admin::v1::ListFlagsRequest& a, const ::tokuly::admin::v1::ListFlagsRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::ListFlagsRequest& a, const ::tokuly::admin::v1::ListFlagsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListFlagsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListFlagsResponse& out);
inline bool operator==(const ::tokuly::admin::v1::ListFlagsResponse& a, const ::tokuly::admin::v1::ListFlagsResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::ListFlagsResponse& a, const ::tokuly::admin::v1::ListFlagsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListManagedAnnouncementsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListManagedAnnouncementsRequest& out);
inline bool operator==(const ::tokuly::admin::v1::ListManagedAnnouncementsRequest& a, const ::tokuly::admin::v1::ListManagedAnnouncementsRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::ListManagedAnnouncementsRequest& a, const ::tokuly::admin::v1::ListManagedAnnouncementsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListManagedAnnouncementsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListManagedAnnouncementsResponse& out);
inline bool operator==(const ::tokuly::admin::v1::ListManagedAnnouncementsResponse& a, const ::tokuly::admin::v1::ListManagedAnnouncementsResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::ListManagedAnnouncementsResponse& a, const ::tokuly::admin::v1::ListManagedAnnouncementsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListModerationActionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListModerationActionsRequest& out);
inline bool operator==(const ::tokuly::admin::v1::ListModerationActionsRequest& a, const ::tokuly::admin::v1::ListModerationActionsRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::ListModerationActionsRequest& a, const ::tokuly::admin::v1::ListModerationActionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListModerationActionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListModerationActionsResponse& out);
inline bool operator==(const ::tokuly::admin::v1::ListModerationActionsResponse& a, const ::tokuly::admin::v1::ListModerationActionsResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::ListModerationActionsResponse& a, const ::tokuly::admin::v1::ListModerationActionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListServerSettingChangesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListServerSettingChangesRequest& out);
inline bool operator==(const ::tokuly::admin::v1::ListServerSettingChangesRequest& a, const ::tokuly::admin::v1::ListServerSettingChangesRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::ListServerSettingChangesRequest& a, const ::tokuly::admin::v1::ListServerSettingChangesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListServerSettingChangesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListServerSettingChangesResponse& out);
inline bool operator==(const ::tokuly::admin::v1::ListServerSettingChangesResponse& a, const ::tokuly::admin::v1::ListServerSettingChangesResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::ListServerSettingChangesResponse& a, const ::tokuly::admin::v1::ListServerSettingChangesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListServerSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListServerSettingsRequest& out);
inline bool operator==(const ::tokuly::admin::v1::ListServerSettingsRequest& a, const ::tokuly::admin::v1::ListServerSettingsRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::ListServerSettingsRequest& a, const ::tokuly::admin::v1::ListServerSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListServerSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListServerSettingsResponse& out);
inline bool operator==(const ::tokuly::admin::v1::ListServerSettingsResponse& a, const ::tokuly::admin::v1::ListServerSettingsResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::ListServerSettingsResponse& a, const ::tokuly::admin::v1::ListServerSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::LocalizedText& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::LocalizedText& out);
inline bool operator==(const ::tokuly::admin::v1::LocalizedText& a, const ::tokuly::admin::v1::LocalizedText& b);
inline bool operator!=(const ::tokuly::admin::v1::LocalizedText& a, const ::tokuly::admin::v1::LocalizedText& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ManagedAnnouncement& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ManagedAnnouncement& out);
inline bool operator==(const ::tokuly::admin::v1::ManagedAnnouncement& a, const ::tokuly::admin::v1::ManagedAnnouncement& b);
inline bool operator!=(const ::tokuly::admin::v1::ManagedAnnouncement& a, const ::tokuly::admin::v1::ManagedAnnouncement& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ModerationAction& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ModerationAction& out);
inline bool operator==(const ::tokuly::admin::v1::ModerationAction& a, const ::tokuly::admin::v1::ModerationAction& b);
inline bool operator!=(const ::tokuly::admin::v1::ModerationAction& a, const ::tokuly::admin::v1::ModerationAction& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ModerationCase& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ModerationCase& out);
inline bool operator==(const ::tokuly::admin::v1::ModerationCase& a, const ::tokuly::admin::v1::ModerationCase& b);
inline bool operator!=(const ::tokuly::admin::v1::ModerationCase& a, const ::tokuly::admin::v1::ModerationCase& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ModerationStats& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ModerationStats& out);
inline bool operator==(const ::tokuly::admin::v1::ModerationStats& a, const ::tokuly::admin::v1::ModerationStats& b);
inline bool operator!=(const ::tokuly::admin::v1::ModerationStats& a, const ::tokuly::admin::v1::ModerationStats& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::PublishAnnouncementRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::PublishAnnouncementRequest& out);
inline bool operator==(const ::tokuly::admin::v1::PublishAnnouncementRequest& a, const ::tokuly::admin::v1::PublishAnnouncementRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::PublishAnnouncementRequest& a, const ::tokuly::admin::v1::PublishAnnouncementRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::PublishAnnouncementResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::PublishAnnouncementResponse& out);
inline bool operator==(const ::tokuly::admin::v1::PublishAnnouncementResponse& a, const ::tokuly::admin::v1::PublishAnnouncementResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::PublishAnnouncementResponse& a, const ::tokuly::admin::v1::PublishAnnouncementResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::QueueStats& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::QueueStats& out);
inline bool operator==(const ::tokuly::admin::v1::QueueStats& a, const ::tokuly::admin::v1::QueueStats& b);
inline bool operator!=(const ::tokuly::admin::v1::QueueStats& a, const ::tokuly::admin::v1::QueueStats& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::RedriveDeadLettersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::RedriveDeadLettersRequest& out);
inline bool operator==(const ::tokuly::admin::v1::RedriveDeadLettersRequest& a, const ::tokuly::admin::v1::RedriveDeadLettersRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::RedriveDeadLettersRequest& a, const ::tokuly::admin::v1::RedriveDeadLettersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::RedriveDeadLettersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::RedriveDeadLettersResponse& out);
inline bool operator==(const ::tokuly::admin::v1::RedriveDeadLettersResponse& a, const ::tokuly::admin::v1::RedriveDeadLettersResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::RedriveDeadLettersResponse& a, const ::tokuly::admin::v1::RedriveDeadLettersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ReopenCaseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ReopenCaseRequest& out);
inline bool operator==(const ::tokuly::admin::v1::ReopenCaseRequest& a, const ::tokuly::admin::v1::ReopenCaseRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::ReopenCaseRequest& a, const ::tokuly::admin::v1::ReopenCaseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ReopenCaseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ReopenCaseResponse& out);
inline bool operator==(const ::tokuly::admin::v1::ReopenCaseResponse& a, const ::tokuly::admin::v1::ReopenCaseResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::ReopenCaseResponse& a, const ::tokuly::admin::v1::ReopenCaseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ResolveCaseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ResolveCaseRequest& out);
inline bool operator==(const ::tokuly::admin::v1::ResolveCaseRequest& a, const ::tokuly::admin::v1::ResolveCaseRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::ResolveCaseRequest& a, const ::tokuly::admin::v1::ResolveCaseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ResolveCaseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ResolveCaseResponse& out);
inline bool operator==(const ::tokuly::admin::v1::ResolveCaseResponse& a, const ::tokuly::admin::v1::ResolveCaseResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::ResolveCaseResponse& a, const ::tokuly::admin::v1::ResolveCaseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::RevokeUserSessionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::RevokeUserSessionsRequest& out);
inline bool operator==(const ::tokuly::admin::v1::RevokeUserSessionsRequest& a, const ::tokuly::admin::v1::RevokeUserSessionsRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::RevokeUserSessionsRequest& a, const ::tokuly::admin::v1::RevokeUserSessionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::RevokeUserSessionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::RevokeUserSessionsResponse& out);
inline bool operator==(const ::tokuly::admin::v1::RevokeUserSessionsResponse& a, const ::tokuly::admin::v1::RevokeUserSessionsResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::RevokeUserSessionsResponse& a, const ::tokuly::admin::v1::RevokeUserSessionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SearchUsersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SearchUsersRequest& out);
inline bool operator==(const ::tokuly::admin::v1::SearchUsersRequest& a, const ::tokuly::admin::v1::SearchUsersRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::SearchUsersRequest& a, const ::tokuly::admin::v1::SearchUsersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SearchUsersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SearchUsersResponse& out);
inline bool operator==(const ::tokuly::admin::v1::SearchUsersResponse& a, const ::tokuly::admin::v1::SearchUsersResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::SearchUsersResponse& a, const ::tokuly::admin::v1::SearchUsersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ServerSetting& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ServerSetting& out);
inline bool operator==(const ::tokuly::admin::v1::ServerSetting& a, const ::tokuly::admin::v1::ServerSetting& b);
inline bool operator!=(const ::tokuly::admin::v1::ServerSetting& a, const ::tokuly::admin::v1::ServerSetting& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ServerSettingChange& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ServerSettingChange& out);
inline bool operator==(const ::tokuly::admin::v1::ServerSettingChange& a, const ::tokuly::admin::v1::ServerSettingChange& b);
inline bool operator!=(const ::tokuly::admin::v1::ServerSettingChange& a, const ::tokuly::admin::v1::ServerSettingChange& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SetUserRolesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SetUserRolesRequest& out);
inline bool operator==(const ::tokuly::admin::v1::SetUserRolesRequest& a, const ::tokuly::admin::v1::SetUserRolesRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::SetUserRolesRequest& a, const ::tokuly::admin::v1::SetUserRolesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SetUserRolesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SetUserRolesResponse& out);
inline bool operator==(const ::tokuly::admin::v1::SetUserRolesResponse& a, const ::tokuly::admin::v1::SetUserRolesResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::SetUserRolesResponse& a, const ::tokuly::admin::v1::SetUserRolesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SetUserVerifiedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SetUserVerifiedRequest& out);
inline bool operator==(const ::tokuly::admin::v1::SetUserVerifiedRequest& a, const ::tokuly::admin::v1::SetUserVerifiedRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::SetUserVerifiedRequest& a, const ::tokuly::admin::v1::SetUserVerifiedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SetUserVerifiedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SetUserVerifiedResponse& out);
inline bool operator==(const ::tokuly::admin::v1::SetUserVerifiedResponse& a, const ::tokuly::admin::v1::SetUserVerifiedResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::SetUserVerifiedResponse& a, const ::tokuly::admin::v1::SetUserVerifiedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::StreamStats& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::StreamStats& out);
inline bool operator==(const ::tokuly::admin::v1::StreamStats& a, const ::tokuly::admin::v1::StreamStats& b);
inline bool operator!=(const ::tokuly::admin::v1::StreamStats& a, const ::tokuly::admin::v1::StreamStats& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SuspendUserRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SuspendUserRequest& out);
inline bool operator==(const ::tokuly::admin::v1::SuspendUserRequest& a, const ::tokuly::admin::v1::SuspendUserRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::SuspendUserRequest& a, const ::tokuly::admin::v1::SuspendUserRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SuspendUserResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SuspendUserResponse& out);
inline bool operator==(const ::tokuly::admin::v1::SuspendUserResponse& a, const ::tokuly::admin::v1::SuspendUserResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::SuspendUserResponse& a, const ::tokuly::admin::v1::SuspendUserResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::Suspension& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::Suspension& out);
inline bool operator==(const ::tokuly::admin::v1::Suspension& a, const ::tokuly::admin::v1::Suspension& b);
inline bool operator!=(const ::tokuly::admin::v1::Suspension& a, const ::tokuly::admin::v1::Suspension& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::TakedownContentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::TakedownContentRequest& out);
inline bool operator==(const ::tokuly::admin::v1::TakedownContentRequest& a, const ::tokuly::admin::v1::TakedownContentRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::TakedownContentRequest& a, const ::tokuly::admin::v1::TakedownContentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::TakedownContentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::TakedownContentResponse& out);
inline bool operator==(const ::tokuly::admin::v1::TakedownContentResponse& a, const ::tokuly::admin::v1::TakedownContentResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::TakedownContentResponse& a, const ::tokuly::admin::v1::TakedownContentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UnpublishAnnouncementRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UnpublishAnnouncementRequest& out);
inline bool operator==(const ::tokuly::admin::v1::UnpublishAnnouncementRequest& a, const ::tokuly::admin::v1::UnpublishAnnouncementRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::UnpublishAnnouncementRequest& a, const ::tokuly::admin::v1::UnpublishAnnouncementRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UnpublishAnnouncementResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UnpublishAnnouncementResponse& out);
inline bool operator==(const ::tokuly::admin::v1::UnpublishAnnouncementResponse& a, const ::tokuly::admin::v1::UnpublishAnnouncementResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::UnpublishAnnouncementResponse& a, const ::tokuly::admin::v1::UnpublishAnnouncementResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UnsuspendUserRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UnsuspendUserRequest& out);
inline bool operator==(const ::tokuly::admin::v1::UnsuspendUserRequest& a, const ::tokuly::admin::v1::UnsuspendUserRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::UnsuspendUserRequest& a, const ::tokuly::admin::v1::UnsuspendUserRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UnsuspendUserResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UnsuspendUserResponse& out);
inline bool operator==(const ::tokuly::admin::v1::UnsuspendUserResponse& a, const ::tokuly::admin::v1::UnsuspendUserResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::UnsuspendUserResponse& a, const ::tokuly::admin::v1::UnsuspendUserResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UpdateAnnouncementRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UpdateAnnouncementRequest& out);
inline bool operator==(const ::tokuly::admin::v1::UpdateAnnouncementRequest& a, const ::tokuly::admin::v1::UpdateAnnouncementRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::UpdateAnnouncementRequest& a, const ::tokuly::admin::v1::UpdateAnnouncementRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UpdateAnnouncementResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UpdateAnnouncementResponse& out);
inline bool operator==(const ::tokuly::admin::v1::UpdateAnnouncementResponse& a, const ::tokuly::admin::v1::UpdateAnnouncementResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::UpdateAnnouncementResponse& a, const ::tokuly::admin::v1::UpdateAnnouncementResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UpdateFlagRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UpdateFlagRequest& out);
inline bool operator==(const ::tokuly::admin::v1::UpdateFlagRequest& a, const ::tokuly::admin::v1::UpdateFlagRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::UpdateFlagRequest& a, const ::tokuly::admin::v1::UpdateFlagRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UpdateFlagResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UpdateFlagResponse& out);
inline bool operator==(const ::tokuly::admin::v1::UpdateFlagResponse& a, const ::tokuly::admin::v1::UpdateFlagResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::UpdateFlagResponse& a, const ::tokuly::admin::v1::UpdateFlagResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UpdateServerSettingRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UpdateServerSettingRequest& out);
inline bool operator==(const ::tokuly::admin::v1::UpdateServerSettingRequest& a, const ::tokuly::admin::v1::UpdateServerSettingRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::UpdateServerSettingRequest& a, const ::tokuly::admin::v1::UpdateServerSettingRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UpdateServerSettingResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UpdateServerSettingResponse& out);
inline bool operator==(const ::tokuly::admin::v1::UpdateServerSettingResponse& a, const ::tokuly::admin::v1::UpdateServerSettingResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::UpdateServerSettingResponse& a, const ::tokuly::admin::v1::UpdateServerSettingResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UserModerationSummary& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UserModerationSummary& out);
inline bool operator==(const ::tokuly::admin::v1::UserModerationSummary& a, const ::tokuly::admin::v1::UserModerationSummary& b);
inline bool operator!=(const ::tokuly::admin::v1::UserModerationSummary& a, const ::tokuly::admin::v1::UserModerationSummary& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UserStats& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UserStats& out);
inline bool operator==(const ::tokuly::admin::v1::UserStats& a, const ::tokuly::admin::v1::UserStats& b);
inline bool operator!=(const ::tokuly::admin::v1::UserStats& a, const ::tokuly::admin::v1::UserStats& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::WarnUserRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::WarnUserRequest& out);
inline bool operator==(const ::tokuly::admin::v1::WarnUserRequest& a, const ::tokuly::admin::v1::WarnUserRequest& b);
inline bool operator!=(const ::tokuly::admin::v1::WarnUserRequest& a, const ::tokuly::admin::v1::WarnUserRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::WarnUserResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::WarnUserResponse& out);
inline bool operator==(const ::tokuly::admin::v1::WarnUserResponse& a, const ::tokuly::admin::v1::WarnUserResponse& b);
inline bool operator!=(const ::tokuly::admin::v1::WarnUserResponse& a, const ::tokuly::admin::v1::WarnUserResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::AccountState value) {
  switch (value) {
    case ::tokuly::admin::v1::AccountState::ACCOUNT_STATE_UNSPECIFIED: return ::tokuly::Json("ACCOUNT_STATE_UNSPECIFIED");
    case ::tokuly::admin::v1::AccountState::ACCOUNT_STATE_ACTIVE: return ::tokuly::Json("ACCOUNT_STATE_ACTIVE");
    case ::tokuly::admin::v1::AccountState::ACCOUNT_STATE_SUSPENDED: return ::tokuly::Json("ACCOUNT_STATE_SUSPENDED");
    case ::tokuly::admin::v1::AccountState::ACCOUNT_STATE_DELETION_SCHEDULED: return ::tokuly::Json("ACCOUNT_STATE_DELETION_SCHEDULED");
    case ::tokuly::admin::v1::AccountState::ACCOUNT_STATE_DELETED: return ::tokuly::Json("ACCOUNT_STATE_DELETED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AccountState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ACCOUNT_STATE_UNSPECIFIED") { out = ::tokuly::admin::v1::AccountState::ACCOUNT_STATE_UNSPECIFIED; return; }
    if (name == "ACCOUNT_STATE_ACTIVE") { out = ::tokuly::admin::v1::AccountState::ACCOUNT_STATE_ACTIVE; return; }
    if (name == "ACCOUNT_STATE_SUSPENDED") { out = ::tokuly::admin::v1::AccountState::ACCOUNT_STATE_SUSPENDED; return; }
    if (name == "ACCOUNT_STATE_DELETION_SCHEDULED") { out = ::tokuly::admin::v1::AccountState::ACCOUNT_STATE_DELETION_SCHEDULED; return; }
    if (name == "ACCOUNT_STATE_DELETED") { out = ::tokuly::admin::v1::AccountState::ACCOUNT_STATE_DELETED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::admin::v1::AccountState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::AnnouncementCategory value) {
  switch (value) {
    case ::tokuly::admin::v1::AnnouncementCategory::ANNOUNCEMENT_CATEGORY_UNSPECIFIED: return ::tokuly::Json("ANNOUNCEMENT_CATEGORY_UNSPECIFIED");
    case ::tokuly::admin::v1::AnnouncementCategory::ANNOUNCEMENT_CATEGORY_UPDATE: return ::tokuly::Json("ANNOUNCEMENT_CATEGORY_UPDATE");
    case ::tokuly::admin::v1::AnnouncementCategory::ANNOUNCEMENT_CATEGORY_MAINTENANCE: return ::tokuly::Json("ANNOUNCEMENT_CATEGORY_MAINTENANCE");
    case ::tokuly::admin::v1::AnnouncementCategory::ANNOUNCEMENT_CATEGORY_EVENT: return ::tokuly::Json("ANNOUNCEMENT_CATEGORY_EVENT");
    case ::tokuly::admin::v1::AnnouncementCategory::ANNOUNCEMENT_CATEGORY_IMPORTANT: return ::tokuly::Json("ANNOUNCEMENT_CATEGORY_IMPORTANT");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AnnouncementCategory& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ANNOUNCEMENT_CATEGORY_UNSPECIFIED") { out = ::tokuly::admin::v1::AnnouncementCategory::ANNOUNCEMENT_CATEGORY_UNSPECIFIED; return; }
    if (name == "ANNOUNCEMENT_CATEGORY_UPDATE") { out = ::tokuly::admin::v1::AnnouncementCategory::ANNOUNCEMENT_CATEGORY_UPDATE; return; }
    if (name == "ANNOUNCEMENT_CATEGORY_MAINTENANCE") { out = ::tokuly::admin::v1::AnnouncementCategory::ANNOUNCEMENT_CATEGORY_MAINTENANCE; return; }
    if (name == "ANNOUNCEMENT_CATEGORY_EVENT") { out = ::tokuly::admin::v1::AnnouncementCategory::ANNOUNCEMENT_CATEGORY_EVENT; return; }
    if (name == "ANNOUNCEMENT_CATEGORY_IMPORTANT") { out = ::tokuly::admin::v1::AnnouncementCategory::ANNOUNCEMENT_CATEGORY_IMPORTANT; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::admin::v1::AnnouncementCategory>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::AnnouncementStatus value) {
  switch (value) {
    case ::tokuly::admin::v1::AnnouncementStatus::ANNOUNCEMENT_STATUS_UNSPECIFIED: return ::tokuly::Json("ANNOUNCEMENT_STATUS_UNSPECIFIED");
    case ::tokuly::admin::v1::AnnouncementStatus::ANNOUNCEMENT_STATUS_DRAFT: return ::tokuly::Json("ANNOUNCEMENT_STATUS_DRAFT");
    case ::tokuly::admin::v1::AnnouncementStatus::ANNOUNCEMENT_STATUS_SCHEDULED: return ::tokuly::Json("ANNOUNCEMENT_STATUS_SCHEDULED");
    case ::tokuly::admin::v1::AnnouncementStatus::ANNOUNCEMENT_STATUS_PUBLISHED: return ::tokuly::Json("ANNOUNCEMENT_STATUS_PUBLISHED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AnnouncementStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ANNOUNCEMENT_STATUS_UNSPECIFIED") { out = ::tokuly::admin::v1::AnnouncementStatus::ANNOUNCEMENT_STATUS_UNSPECIFIED; return; }
    if (name == "ANNOUNCEMENT_STATUS_DRAFT") { out = ::tokuly::admin::v1::AnnouncementStatus::ANNOUNCEMENT_STATUS_DRAFT; return; }
    if (name == "ANNOUNCEMENT_STATUS_SCHEDULED") { out = ::tokuly::admin::v1::AnnouncementStatus::ANNOUNCEMENT_STATUS_SCHEDULED; return; }
    if (name == "ANNOUNCEMENT_STATUS_PUBLISHED") { out = ::tokuly::admin::v1::AnnouncementStatus::ANNOUNCEMENT_STATUS_PUBLISHED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::admin::v1::AnnouncementStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::AssigneeFilter value) {
  switch (value) {
    case ::tokuly::admin::v1::AssigneeFilter::ASSIGNEE_FILTER_UNSPECIFIED: return ::tokuly::Json("ASSIGNEE_FILTER_UNSPECIFIED");
    case ::tokuly::admin::v1::AssigneeFilter::ASSIGNEE_FILTER_MINE: return ::tokuly::Json("ASSIGNEE_FILTER_MINE");
    case ::tokuly::admin::v1::AssigneeFilter::ASSIGNEE_FILTER_UNASSIGNED: return ::tokuly::Json("ASSIGNEE_FILTER_UNASSIGNED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AssigneeFilter& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ASSIGNEE_FILTER_UNSPECIFIED") { out = ::tokuly::admin::v1::AssigneeFilter::ASSIGNEE_FILTER_UNSPECIFIED; return; }
    if (name == "ASSIGNEE_FILTER_MINE") { out = ::tokuly::admin::v1::AssigneeFilter::ASSIGNEE_FILTER_MINE; return; }
    if (name == "ASSIGNEE_FILTER_UNASSIGNED") { out = ::tokuly::admin::v1::AssigneeFilter::ASSIGNEE_FILTER_UNASSIGNED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::admin::v1::AssigneeFilter>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::CaseSort value) {
  switch (value) {
    case ::tokuly::admin::v1::CaseSort::CASE_SORT_UNSPECIFIED: return ::tokuly::Json("CASE_SORT_UNSPECIFIED");
    case ::tokuly::admin::v1::CaseSort::CASE_SORT_OLDEST: return ::tokuly::Json("CASE_SORT_OLDEST");
    case ::tokuly::admin::v1::CaseSort::CASE_SORT_MOST_REPORTED: return ::tokuly::Json("CASE_SORT_MOST_REPORTED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CaseSort& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CASE_SORT_UNSPECIFIED") { out = ::tokuly::admin::v1::CaseSort::CASE_SORT_UNSPECIFIED; return; }
    if (name == "CASE_SORT_OLDEST") { out = ::tokuly::admin::v1::CaseSort::CASE_SORT_OLDEST; return; }
    if (name == "CASE_SORT_MOST_REPORTED") { out = ::tokuly::admin::v1::CaseSort::CASE_SORT_MOST_REPORTED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::admin::v1::CaseSort>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::CaseStatus value) {
  switch (value) {
    case ::tokuly::admin::v1::CaseStatus::CASE_STATUS_UNSPECIFIED: return ::tokuly::Json("CASE_STATUS_UNSPECIFIED");
    case ::tokuly::admin::v1::CaseStatus::CASE_STATUS_OPEN: return ::tokuly::Json("CASE_STATUS_OPEN");
    case ::tokuly::admin::v1::CaseStatus::CASE_STATUS_RESOLVED: return ::tokuly::Json("CASE_STATUS_RESOLVED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CaseStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CASE_STATUS_UNSPECIFIED") { out = ::tokuly::admin::v1::CaseStatus::CASE_STATUS_UNSPECIFIED; return; }
    if (name == "CASE_STATUS_OPEN") { out = ::tokuly::admin::v1::CaseStatus::CASE_STATUS_OPEN; return; }
    if (name == "CASE_STATUS_RESOLVED") { out = ::tokuly::admin::v1::CaseStatus::CASE_STATUS_RESOLVED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::admin::v1::CaseStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::FlagDecision value) {
  switch (value) {
    case ::tokuly::admin::v1::FlagDecision::FLAG_DECISION_UNSPECIFIED: return ::tokuly::Json("FLAG_DECISION_UNSPECIFIED");
    case ::tokuly::admin::v1::FlagDecision::FLAG_DECISION_ALLOW_LISTED: return ::tokuly::Json("FLAG_DECISION_ALLOW_LISTED");
    case ::tokuly::admin::v1::FlagDecision::FLAG_DECISION_DISABLED: return ::tokuly::Json("FLAG_DECISION_DISABLED");
    case ::tokuly::admin::v1::FlagDecision::FLAG_DECISION_EVERYONE: return ::tokuly::Json("FLAG_DECISION_EVERYONE");
    case ::tokuly::admin::v1::FlagDecision::FLAG_DECISION_IN_ROLLOUT: return ::tokuly::Json("FLAG_DECISION_IN_ROLLOUT");
    case ::tokuly::admin::v1::FlagDecision::FLAG_DECISION_OUT_OF_ROLLOUT: return ::tokuly::Json("FLAG_DECISION_OUT_OF_ROLLOUT");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::FlagDecision& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "FLAG_DECISION_UNSPECIFIED") { out = ::tokuly::admin::v1::FlagDecision::FLAG_DECISION_UNSPECIFIED; return; }
    if (name == "FLAG_DECISION_ALLOW_LISTED") { out = ::tokuly::admin::v1::FlagDecision::FLAG_DECISION_ALLOW_LISTED; return; }
    if (name == "FLAG_DECISION_DISABLED") { out = ::tokuly::admin::v1::FlagDecision::FLAG_DECISION_DISABLED; return; }
    if (name == "FLAG_DECISION_EVERYONE") { out = ::tokuly::admin::v1::FlagDecision::FLAG_DECISION_EVERYONE; return; }
    if (name == "FLAG_DECISION_IN_ROLLOUT") { out = ::tokuly::admin::v1::FlagDecision::FLAG_DECISION_IN_ROLLOUT; return; }
    if (name == "FLAG_DECISION_OUT_OF_ROLLOUT") { out = ::tokuly::admin::v1::FlagDecision::FLAG_DECISION_OUT_OF_ROLLOUT; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::admin::v1::FlagDecision>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::ModerationActionKind value) {
  switch (value) {
    case ::tokuly::admin::v1::ModerationActionKind::MODERATION_ACTION_KIND_UNSPECIFIED: return ::tokuly::Json("MODERATION_ACTION_KIND_UNSPECIFIED");
    case ::tokuly::admin::v1::ModerationActionKind::MODERATION_ACTION_KIND_DISMISS: return ::tokuly::Json("MODERATION_ACTION_KIND_DISMISS");
    case ::tokuly::admin::v1::ModerationActionKind::MODERATION_ACTION_KIND_REMOVE_CONTENT: return ::tokuly::Json("MODERATION_ACTION_KIND_REMOVE_CONTENT");
    case ::tokuly::admin::v1::ModerationActionKind::MODERATION_ACTION_KIND_WARN: return ::tokuly::Json("MODERATION_ACTION_KIND_WARN");
    case ::tokuly::admin::v1::ModerationActionKind::MODERATION_ACTION_KIND_SUSPEND: return ::tokuly::Json("MODERATION_ACTION_KIND_SUSPEND");
    case ::tokuly::admin::v1::ModerationActionKind::MODERATION_ACTION_KIND_BAN: return ::tokuly::Json("MODERATION_ACTION_KIND_BAN");
    case ::tokuly::admin::v1::ModerationActionKind::MODERATION_ACTION_KIND_UNSUSPEND: return ::tokuly::Json("MODERATION_ACTION_KIND_UNSUSPEND");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ModerationActionKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "MODERATION_ACTION_KIND_UNSPECIFIED") { out = ::tokuly::admin::v1::ModerationActionKind::MODERATION_ACTION_KIND_UNSPECIFIED; return; }
    if (name == "MODERATION_ACTION_KIND_DISMISS") { out = ::tokuly::admin::v1::ModerationActionKind::MODERATION_ACTION_KIND_DISMISS; return; }
    if (name == "MODERATION_ACTION_KIND_REMOVE_CONTENT") { out = ::tokuly::admin::v1::ModerationActionKind::MODERATION_ACTION_KIND_REMOVE_CONTENT; return; }
    if (name == "MODERATION_ACTION_KIND_WARN") { out = ::tokuly::admin::v1::ModerationActionKind::MODERATION_ACTION_KIND_WARN; return; }
    if (name == "MODERATION_ACTION_KIND_SUSPEND") { out = ::tokuly::admin::v1::ModerationActionKind::MODERATION_ACTION_KIND_SUSPEND; return; }
    if (name == "MODERATION_ACTION_KIND_BAN") { out = ::tokuly::admin::v1::ModerationActionKind::MODERATION_ACTION_KIND_BAN; return; }
    if (name == "MODERATION_ACTION_KIND_UNSUSPEND") { out = ::tokuly::admin::v1::ModerationActionKind::MODERATION_ACTION_KIND_UNSUSPEND; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::admin::v1::ModerationActionKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::ReportCategory value) {
  switch (value) {
    case ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_UNSPECIFIED: return ::tokuly::Json("REPORT_CATEGORY_UNSPECIFIED");
    case ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_SPAM: return ::tokuly::Json("REPORT_CATEGORY_SPAM");
    case ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_HARASSMENT: return ::tokuly::Json("REPORT_CATEGORY_HARASSMENT");
    case ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_HATE: return ::tokuly::Json("REPORT_CATEGORY_HATE");
    case ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_SEXUAL: return ::tokuly::Json("REPORT_CATEGORY_SEXUAL");
    case ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_VIOLENCE: return ::tokuly::Json("REPORT_CATEGORY_VIOLENCE");
    case ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_SELF_HARM: return ::tokuly::Json("REPORT_CATEGORY_SELF_HARM");
    case ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_ILLEGAL: return ::tokuly::Json("REPORT_CATEGORY_ILLEGAL");
    case ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_IMPERSONATION: return ::tokuly::Json("REPORT_CATEGORY_IMPERSONATION");
    case ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_COPYRIGHT: return ::tokuly::Json("REPORT_CATEGORY_COPYRIGHT");
    case ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_OTHER: return ::tokuly::Json("REPORT_CATEGORY_OTHER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ReportCategory& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "REPORT_CATEGORY_UNSPECIFIED") { out = ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_UNSPECIFIED; return; }
    if (name == "REPORT_CATEGORY_SPAM") { out = ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_SPAM; return; }
    if (name == "REPORT_CATEGORY_HARASSMENT") { out = ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_HARASSMENT; return; }
    if (name == "REPORT_CATEGORY_HATE") { out = ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_HATE; return; }
    if (name == "REPORT_CATEGORY_SEXUAL") { out = ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_SEXUAL; return; }
    if (name == "REPORT_CATEGORY_VIOLENCE") { out = ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_VIOLENCE; return; }
    if (name == "REPORT_CATEGORY_SELF_HARM") { out = ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_SELF_HARM; return; }
    if (name == "REPORT_CATEGORY_ILLEGAL") { out = ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_ILLEGAL; return; }
    if (name == "REPORT_CATEGORY_IMPERSONATION") { out = ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_IMPERSONATION; return; }
    if (name == "REPORT_CATEGORY_COPYRIGHT") { out = ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_COPYRIGHT; return; }
    if (name == "REPORT_CATEGORY_OTHER") { out = ::tokuly::admin::v1::ReportCategory::REPORT_CATEGORY_OTHER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::admin::v1::ReportCategory>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::ServerProcess value) {
  switch (value) {
    case ::tokuly::admin::v1::ServerProcess::SERVER_PROCESS_UNSPECIFIED: return ::tokuly::Json("SERVER_PROCESS_UNSPECIFIED");
    case ::tokuly::admin::v1::ServerProcess::SERVER_PROCESS_API: return ::tokuly::Json("SERVER_PROCESS_API");
    case ::tokuly::admin::v1::ServerProcess::SERVER_PROCESS_REALTIME: return ::tokuly::Json("SERVER_PROCESS_REALTIME");
    case ::tokuly::admin::v1::ServerProcess::SERVER_PROCESS_WORKER: return ::tokuly::Json("SERVER_PROCESS_WORKER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ServerProcess& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SERVER_PROCESS_UNSPECIFIED") { out = ::tokuly::admin::v1::ServerProcess::SERVER_PROCESS_UNSPECIFIED; return; }
    if (name == "SERVER_PROCESS_API") { out = ::tokuly::admin::v1::ServerProcess::SERVER_PROCESS_API; return; }
    if (name == "SERVER_PROCESS_REALTIME") { out = ::tokuly::admin::v1::ServerProcess::SERVER_PROCESS_REALTIME; return; }
    if (name == "SERVER_PROCESS_WORKER") { out = ::tokuly::admin::v1::ServerProcess::SERVER_PROCESS_WORKER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::admin::v1::ServerProcess>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::ServerSettingKind value) {
  switch (value) {
    case ::tokuly::admin::v1::ServerSettingKind::SERVER_SETTING_KIND_UNSPECIFIED: return ::tokuly::Json("SERVER_SETTING_KIND_UNSPECIFIED");
    case ::tokuly::admin::v1::ServerSettingKind::SERVER_SETTING_KIND_BOOL: return ::tokuly::Json("SERVER_SETTING_KIND_BOOL");
    case ::tokuly::admin::v1::ServerSettingKind::SERVER_SETTING_KIND_INTEGER: return ::tokuly::Json("SERVER_SETTING_KIND_INTEGER");
    case ::tokuly::admin::v1::ServerSettingKind::SERVER_SETTING_KIND_NUMBER: return ::tokuly::Json("SERVER_SETTING_KIND_NUMBER");
    case ::tokuly::admin::v1::ServerSettingKind::SERVER_SETTING_KIND_TEXT: return ::tokuly::Json("SERVER_SETTING_KIND_TEXT");
    case ::tokuly::admin::v1::ServerSettingKind::SERVER_SETTING_KIND_LIST: return ::tokuly::Json("SERVER_SETTING_KIND_LIST");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ServerSettingKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SERVER_SETTING_KIND_UNSPECIFIED") { out = ::tokuly::admin::v1::ServerSettingKind::SERVER_SETTING_KIND_UNSPECIFIED; return; }
    if (name == "SERVER_SETTING_KIND_BOOL") { out = ::tokuly::admin::v1::ServerSettingKind::SERVER_SETTING_KIND_BOOL; return; }
    if (name == "SERVER_SETTING_KIND_INTEGER") { out = ::tokuly::admin::v1::ServerSettingKind::SERVER_SETTING_KIND_INTEGER; return; }
    if (name == "SERVER_SETTING_KIND_NUMBER") { out = ::tokuly::admin::v1::ServerSettingKind::SERVER_SETTING_KIND_NUMBER; return; }
    if (name == "SERVER_SETTING_KIND_TEXT") { out = ::tokuly::admin::v1::ServerSettingKind::SERVER_SETTING_KIND_TEXT; return; }
    if (name == "SERVER_SETTING_KIND_LIST") { out = ::tokuly::admin::v1::ServerSettingKind::SERVER_SETTING_KIND_LIST; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::admin::v1::ServerSettingKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::ServerSettingLock value) {
  switch (value) {
    case ::tokuly::admin::v1::ServerSettingLock::SERVER_SETTING_LOCK_UNSPECIFIED: return ::tokuly::Json("SERVER_SETTING_LOCK_UNSPECIFIED");
    case ::tokuly::admin::v1::ServerSettingLock::SERVER_SETTING_LOCK_NONE: return ::tokuly::Json("SERVER_SETTING_LOCK_NONE");
    case ::tokuly::admin::v1::ServerSettingLock::SERVER_SETTING_LOCK_FILE_ONLY: return ::tokuly::Json("SERVER_SETTING_LOCK_FILE_ONLY");
    case ::tokuly::admin::v1::ServerSettingLock::SERVER_SETTING_LOCK_OVERRIDDEN: return ::tokuly::Json("SERVER_SETTING_LOCK_OVERRIDDEN");
    case ::tokuly::admin::v1::ServerSettingLock::SERVER_SETTING_LOCK_MANAGED_ELSEWHERE: return ::tokuly::Json("SERVER_SETTING_LOCK_MANAGED_ELSEWHERE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ServerSettingLock& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SERVER_SETTING_LOCK_UNSPECIFIED") { out = ::tokuly::admin::v1::ServerSettingLock::SERVER_SETTING_LOCK_UNSPECIFIED; return; }
    if (name == "SERVER_SETTING_LOCK_NONE") { out = ::tokuly::admin::v1::ServerSettingLock::SERVER_SETTING_LOCK_NONE; return; }
    if (name == "SERVER_SETTING_LOCK_FILE_ONLY") { out = ::tokuly::admin::v1::ServerSettingLock::SERVER_SETTING_LOCK_FILE_ONLY; return; }
    if (name == "SERVER_SETTING_LOCK_OVERRIDDEN") { out = ::tokuly::admin::v1::ServerSettingLock::SERVER_SETTING_LOCK_OVERRIDDEN; return; }
    if (name == "SERVER_SETTING_LOCK_MANAGED_ELSEWHERE") { out = ::tokuly::admin::v1::ServerSettingLock::SERVER_SETTING_LOCK_MANAGED_ELSEWHERE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::admin::v1::ServerSettingLock>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::admin::v1::ServerSettingSource value) {
  switch (value) {
    case ::tokuly::admin::v1::ServerSettingSource::SERVER_SETTING_SOURCE_UNSPECIFIED: return ::tokuly::Json("SERVER_SETTING_SOURCE_UNSPECIFIED");
    case ::tokuly::admin::v1::ServerSettingSource::SERVER_SETTING_SOURCE_DEFAULT: return ::tokuly::Json("SERVER_SETTING_SOURCE_DEFAULT");
    case ::tokuly::admin::v1::ServerSettingSource::SERVER_SETTING_SOURCE_CONSOLE: return ::tokuly::Json("SERVER_SETTING_SOURCE_CONSOLE");
    case ::tokuly::admin::v1::ServerSettingSource::SERVER_SETTING_SOURCE_FILE: return ::tokuly::Json("SERVER_SETTING_SOURCE_FILE");
    case ::tokuly::admin::v1::ServerSettingSource::SERVER_SETTING_SOURCE_ENVIRONMENT: return ::tokuly::Json("SERVER_SETTING_SOURCE_ENVIRONMENT");
    case ::tokuly::admin::v1::ServerSettingSource::SERVER_SETTING_SOURCE_COMMAND_LINE: return ::tokuly::Json("SERVER_SETTING_SOURCE_COMMAND_LINE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ServerSettingSource& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SERVER_SETTING_SOURCE_UNSPECIFIED") { out = ::tokuly::admin::v1::ServerSettingSource::SERVER_SETTING_SOURCE_UNSPECIFIED; return; }
    if (name == "SERVER_SETTING_SOURCE_DEFAULT") { out = ::tokuly::admin::v1::ServerSettingSource::SERVER_SETTING_SOURCE_DEFAULT; return; }
    if (name == "SERVER_SETTING_SOURCE_CONSOLE") { out = ::tokuly::admin::v1::ServerSettingSource::SERVER_SETTING_SOURCE_CONSOLE; return; }
    if (name == "SERVER_SETTING_SOURCE_FILE") { out = ::tokuly::admin::v1::ServerSettingSource::SERVER_SETTING_SOURCE_FILE; return; }
    if (name == "SERVER_SETTING_SOURCE_ENVIRONMENT") { out = ::tokuly::admin::v1::ServerSettingSource::SERVER_SETTING_SOURCE_ENVIRONMENT; return; }
    if (name == "SERVER_SETTING_SOURCE_COMMAND_LINE") { out = ::tokuly::admin::v1::ServerSettingSource::SERVER_SETTING_SOURCE_COMMAND_LINE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::admin::v1::ServerSettingSource>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::AddCaseNoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.case_id.empty()) obj["caseId"] = toJsonValue(value.case_id);
  if (!value.body.empty()) obj["body"] = toJsonValue(value.body);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AddCaseNoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("caseId")) fromJsonValue(json["caseId"], out.case_id);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
}
inline bool operator==(const ::tokuly::admin::v1::AddCaseNoteRequest& a, const ::tokuly::admin::v1::AddCaseNoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::AddCaseNoteRequest& a, const ::tokuly::admin::v1::AddCaseNoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::AddCaseNoteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.note) obj["note"] = toJsonValue(*value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AddCaseNoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::admin::v1::AddCaseNoteResponse& a, const ::tokuly::admin::v1::AddCaseNoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::AddCaseNoteResponse& a, const ::tokuly::admin::v1::AddCaseNoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::AdminUser& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.email.empty()) obj["email"] = toJsonValue(value.email);
  if (value.email_verified != 0) obj["emailVerified"] = toJsonValue(value.email_verified);
  if (!value.roles.empty()) obj["roles"] = toJsonValue(value.roles);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (value.suspension) obj["suspension"] = toJsonValue(*value.suspension);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.deletion_scheduled_at.seconds != 0 || value.deletion_scheduled_at.nanos != 0) obj["deletionScheduledAt"] = toJsonValue(value.deletion_scheduled_at);
  if (value.deleted_at.seconds != 0 || value.deleted_at.nanos != 0) obj["deletedAt"] = toJsonValue(value.deleted_at);
  if (value.last_active_at.seconds != 0 || value.last_active_at.nanos != 0) obj["lastActiveAt"] = toJsonValue(value.last_active_at);
  if (value.active_session_count != 0) obj["activeSessionCount"] = toJsonValue(value.active_session_count);
  if (!value.locale.empty()) obj["locale"] = toJsonValue(value.locale);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AdminUser& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("email")) fromJsonValue(json["email"], out.email);
  if (json.contains("emailVerified")) fromJsonValue(json["emailVerified"], out.email_verified);
  if (json.contains("roles")) fromJsonValue(json["roles"], out.roles);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("suspension")) fromJsonValue(json["suspension"], out.suspension);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("deletionScheduledAt")) fromJsonValue(json["deletionScheduledAt"], out.deletion_scheduled_at);
  if (json.contains("deletedAt")) fromJsonValue(json["deletedAt"], out.deleted_at);
  if (json.contains("lastActiveAt")) fromJsonValue(json["lastActiveAt"], out.last_active_at);
  if (json.contains("activeSessionCount")) fromJsonValue(json["activeSessionCount"], out.active_session_count);
  if (json.contains("locale")) fromJsonValue(json["locale"], out.locale);
}
inline bool operator==(const ::tokuly::admin::v1::AdminUser& a, const ::tokuly::admin::v1::AdminUser& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::AdminUser& a, const ::tokuly::admin::v1::AdminUser& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::Announcement& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.summary.empty()) obj["summary"] = toJsonValue(value.summary);
  if (!value.body.empty()) obj["body"] = toJsonValue(value.body);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (value.pinned != 0) obj["pinned"] = toJsonValue(value.pinned);
  if (value.published_at.seconds != 0 || value.published_at.nanos != 0) obj["publishedAt"] = toJsonValue(value.published_at);
  if (!value.locale.empty()) obj["locale"] = toJsonValue(value.locale);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::Announcement& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("summary")) fromJsonValue(json["summary"], out.summary);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("pinned")) fromJsonValue(json["pinned"], out.pinned);
  if (json.contains("publishedAt")) fromJsonValue(json["publishedAt"], out.published_at);
  if (json.contains("locale")) fromJsonValue(json["locale"], out.locale);
}
inline bool operator==(const ::tokuly::admin::v1::Announcement& a, const ::tokuly::admin::v1::Announcement& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::Announcement& a, const ::tokuly::admin::v1::Announcement& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::AssignCaseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.case_id.empty()) obj["caseId"] = toJsonValue(value.case_id);
  if (!value.assignee_id.empty()) obj["assigneeId"] = toJsonValue(value.assignee_id);
  if (value.unassign != 0) obj["unassign"] = toJsonValue(value.unassign);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AssignCaseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("caseId")) fromJsonValue(json["caseId"], out.case_id);
  if (json.contains("assigneeId")) fromJsonValue(json["assigneeId"], out.assignee_id);
  if (json.contains("unassign")) fromJsonValue(json["unassign"], out.unassign);
}
inline bool operator==(const ::tokuly::admin::v1::AssignCaseRequest& a, const ::tokuly::admin::v1::AssignCaseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::AssignCaseRequest& a, const ::tokuly::admin::v1::AssignCaseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::AssignCaseResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.moderation_case) obj["moderationCase"] = toJsonValue(*value.moderation_case);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AssignCaseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("moderationCase")) fromJsonValue(json["moderationCase"], out.moderation_case);
}
inline bool operator==(const ::tokuly::admin::v1::AssignCaseResponse& a, const ::tokuly::admin::v1::AssignCaseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::AssignCaseResponse& a, const ::tokuly::admin::v1::AssignCaseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::AuditEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.actor) obj["actor"] = toJsonValue(*value.actor);
  if (!value.action.empty()) obj["action"] = toJsonValue(value.action);
  if (!value.target_type.empty()) obj["targetType"] = toJsonValue(value.target_type);
  if (!value.target_id.empty()) obj["targetId"] = toJsonValue(value.target_id);
  if (value.target_user) obj["targetUser"] = toJsonValue(*value.target_user);
  if (value.target_withheld != 0) obj["targetWithheld"] = toJsonValue(value.target_withheld);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (!value.before_json.empty()) obj["beforeJson"] = toJsonValue(value.before_json);
  if (!value.after_json.empty()) obj["afterJson"] = toJsonValue(value.after_json);
  if (!value.ip.empty()) obj["ip"] = toJsonValue(value.ip);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::AuditEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("actor")) fromJsonValue(json["actor"], out.actor);
  if (json.contains("action")) fromJsonValue(json["action"], out.action);
  if (json.contains("targetType")) fromJsonValue(json["targetType"], out.target_type);
  if (json.contains("targetId")) fromJsonValue(json["targetId"], out.target_id);
  if (json.contains("targetUser")) fromJsonValue(json["targetUser"], out.target_user);
  if (json.contains("targetWithheld")) fromJsonValue(json["targetWithheld"], out.target_withheld);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("beforeJson")) fromJsonValue(json["beforeJson"], out.before_json);
  if (json.contains("afterJson")) fromJsonValue(json["afterJson"], out.after_json);
  if (json.contains("ip")) fromJsonValue(json["ip"], out.ip);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::admin::v1::AuditEntry& a, const ::tokuly::admin::v1::AuditEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::AuditEntry& a, const ::tokuly::admin::v1::AuditEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::CaseNote& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.author) obj["author"] = toJsonValue(*value.author);
  if (!value.body.empty()) obj["body"] = toJsonValue(value.body);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CaseNote& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("author")) fromJsonValue(json["author"], out.author);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::admin::v1::CaseNote& a, const ::tokuly::admin::v1::CaseNote& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::CaseNote& a, const ::tokuly::admin::v1::CaseNote& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::CaseReport& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.reporter) obj["reporter"] = toJsonValue(*value.reporter);
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CaseReport& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("reporter")) fromJsonValue(json["reporter"], out.reporter);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::admin::v1::CaseReport& a, const ::tokuly::admin::v1::CaseReport& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::CaseReport& a, const ::tokuly::admin::v1::CaseReport& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::CaseSubject& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CaseSubject& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
}
inline bool operator==(const ::tokuly::admin::v1::CaseSubject& a, const ::tokuly::admin::v1::CaseSubject& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::CaseSubject& a, const ::tokuly::admin::v1::CaseSubject& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ConsumerStats& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.pending != 0) obj["pending"] = toJsonValue(value.pending);
  if (value.ack_pending != 0) obj["ackPending"] = toJsonValue(value.ack_pending);
  if (value.redelivered != 0) obj["redelivered"] = toJsonValue(value.redelivered);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ConsumerStats& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("pending")) fromJsonValue(json["pending"], out.pending);
  if (json.contains("ackPending")) fromJsonValue(json["ackPending"], out.ack_pending);
  if (json.contains("redelivered")) fromJsonValue(json["redelivered"], out.redelivered);
}
inline bool operator==(const ::tokuly::admin::v1::ConsumerStats& a, const ::tokuly::admin::v1::ConsumerStats& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ConsumerStats& a, const ::tokuly::admin::v1::ConsumerStats& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ContentCount& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  if (value.approximate != 0) obj["approximate"] = toJsonValue(value.approximate);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ContentCount& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
  if (json.contains("approximate")) fromJsonValue(json["approximate"], out.approximate);
}
inline bool operator==(const ::tokuly::admin::v1::ContentCount& a, const ::tokuly::admin::v1::ContentCount& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ContentCount& a, const ::tokuly::admin::v1::ContentCount& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::CreateAnnouncementRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.summary) obj["summary"] = toJsonValue(*value.summary);
  if (value.body) obj["body"] = toJsonValue(*value.body);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (value.pinned != 0) obj["pinned"] = toJsonValue(value.pinned);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CreateAnnouncementRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("summary")) fromJsonValue(json["summary"], out.summary);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("pinned")) fromJsonValue(json["pinned"], out.pinned);
}
inline bool operator==(const ::tokuly::admin::v1::CreateAnnouncementRequest& a, const ::tokuly::admin::v1::CreateAnnouncementRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::CreateAnnouncementRequest& a, const ::tokuly::admin::v1::CreateAnnouncementRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::CreateAnnouncementResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.announcement) obj["announcement"] = toJsonValue(*value.announcement);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CreateAnnouncementResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("announcement")) fromJsonValue(json["announcement"], out.announcement);
}
inline bool operator==(const ::tokuly::admin::v1::CreateAnnouncementResponse& a, const ::tokuly::admin::v1::CreateAnnouncementResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::CreateAnnouncementResponse& a, const ::tokuly::admin::v1::CreateAnnouncementResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::CreateFlagRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  if (value.rollout_percent) obj["rolloutPercent"] = toJsonValue(*value.rollout_percent);
  if (!value.allow_user_ids.empty()) obj["allowUserIds"] = toJsonValue(value.allow_user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CreateFlagRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
  if (json.contains("rolloutPercent")) fromJsonValue(json["rolloutPercent"], out.rollout_percent);
  if (json.contains("allowUserIds")) fromJsonValue(json["allowUserIds"], out.allow_user_ids);
}
inline bool operator==(const ::tokuly::admin::v1::CreateFlagRequest& a, const ::tokuly::admin::v1::CreateFlagRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::CreateFlagRequest& a, const ::tokuly::admin::v1::CreateFlagRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::CreateFlagResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.flag) obj["flag"] = toJsonValue(*value.flag);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::CreateFlagResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("flag")) fromJsonValue(json["flag"], out.flag);
}
inline bool operator==(const ::tokuly::admin::v1::CreateFlagResponse& a, const ::tokuly::admin::v1::CreateFlagResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::CreateFlagResponse& a, const ::tokuly::admin::v1::CreateFlagResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::DeadLetter& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.sequence != 0) obj["sequence"] = toJsonValue(value.sequence);
  if (!value.consumer.empty()) obj["consumer"] = toJsonValue(value.consumer);
  if (!value.subject.empty()) obj["subject"] = toJsonValue(value.subject);
  if (!value.error.empty()) obj["error"] = toJsonValue(value.error);
  if (value.deliveries != 0) obj["deliveries"] = toJsonValue(value.deliveries);
  if (value.died_at.seconds != 0 || value.died_at.nanos != 0) obj["diedAt"] = toJsonValue(value.died_at);
  if (!value.event_id.empty()) obj["eventId"] = toJsonValue(value.event_id);
  if (value.occurred_at.seconds != 0 || value.occurred_at.nanos != 0) obj["occurredAt"] = toJsonValue(value.occurred_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::DeadLetter& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sequence")) fromJsonValue(json["sequence"], out.sequence);
  if (json.contains("consumer")) fromJsonValue(json["consumer"], out.consumer);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("error")) fromJsonValue(json["error"], out.error);
  if (json.contains("deliveries")) fromJsonValue(json["deliveries"], out.deliveries);
  if (json.contains("diedAt")) fromJsonValue(json["diedAt"], out.died_at);
  if (json.contains("eventId")) fromJsonValue(json["eventId"], out.event_id);
  if (json.contains("occurredAt")) fromJsonValue(json["occurredAt"], out.occurred_at);
}
inline bool operator==(const ::tokuly::admin::v1::DeadLetter& a, const ::tokuly::admin::v1::DeadLetter& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::DeadLetter& a, const ::tokuly::admin::v1::DeadLetter& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::DeleteAnnouncementRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::DeleteAnnouncementRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
}
inline bool operator==(const ::tokuly::admin::v1::DeleteAnnouncementRequest& a, const ::tokuly::admin::v1::DeleteAnnouncementRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::DeleteAnnouncementRequest& a, const ::tokuly::admin::v1::DeleteAnnouncementRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::DeleteAnnouncementResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::DeleteAnnouncementResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::admin::v1::DeleteAnnouncementResponse& a, const ::tokuly::admin::v1::DeleteAnnouncementResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::DeleteAnnouncementResponse& a, const ::tokuly::admin::v1::DeleteAnnouncementResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::DeleteFlagRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::DeleteFlagRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
}
inline bool operator==(const ::tokuly::admin::v1::DeleteFlagRequest& a, const ::tokuly::admin::v1::DeleteFlagRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::DeleteFlagRequest& a, const ::tokuly::admin::v1::DeleteFlagRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::DeleteFlagResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::DeleteFlagResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::admin::v1::DeleteFlagResponse& a, const ::tokuly::admin::v1::DeleteFlagResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::DeleteFlagResponse& a, const ::tokuly::admin::v1::DeleteFlagResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::DependencyStatus& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.reachable != 0) obj["reachable"] = toJsonValue(value.reachable);
  if (value.latency_ms != 0) obj["latencyMs"] = toJsonValue(value.latency_ms);
  if (!value.detail.empty()) obj["detail"] = toJsonValue(value.detail);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::DependencyStatus& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("reachable")) fromJsonValue(json["reachable"], out.reachable);
  if (json.contains("latencyMs")) fromJsonValue(json["latencyMs"], out.latency_ms);
  if (json.contains("detail")) fromJsonValue(json["detail"], out.detail);
}
inline bool operator==(const ::tokuly::admin::v1::DependencyStatus& a, const ::tokuly::admin::v1::DependencyStatus& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::DependencyStatus& a, const ::tokuly::admin::v1::DependencyStatus& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::EvaluateFlagsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::EvaluateFlagsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::admin::v1::EvaluateFlagsRequest& a, const ::tokuly::admin::v1::EvaluateFlagsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::EvaluateFlagsRequest& a, const ::tokuly::admin::v1::EvaluateFlagsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::EvaluateFlagsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.evaluations.empty()) obj["evaluations"] = toJsonValue(value.evaluations);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::EvaluateFlagsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("evaluations")) fromJsonValue(json["evaluations"], out.evaluations);
}
inline bool operator==(const ::tokuly::admin::v1::EvaluateFlagsResponse& a, const ::tokuly::admin::v1::EvaluateFlagsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::EvaluateFlagsResponse& a, const ::tokuly::admin::v1::EvaluateFlagsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ExportServerSettingsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ExportServerSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::admin::v1::ExportServerSettingsRequest& a, const ::tokuly::admin::v1::ExportServerSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ExportServerSettingsRequest& a, const ::tokuly::admin::v1::ExportServerSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ExportServerSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.toml.empty()) obj["toml"] = toJsonValue(value.toml);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ExportServerSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("toml")) fromJsonValue(json["toml"], out.toml);
}
inline bool operator==(const ::tokuly::admin::v1::ExportServerSettingsResponse& a, const ::tokuly::admin::v1::ExportServerSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ExportServerSettingsResponse& a, const ::tokuly::admin::v1::ExportServerSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::FeatureFlag& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  if (value.rollout_percent != 0) obj["rolloutPercent"] = toJsonValue(value.rollout_percent);
  if (!value.allow_users.empty()) obj["allowUsers"] = toJsonValue(value.allow_users);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::FeatureFlag& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
  if (json.contains("rolloutPercent")) fromJsonValue(json["rolloutPercent"], out.rollout_percent);
  if (json.contains("allowUsers")) fromJsonValue(json["allowUsers"], out.allow_users);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::admin::v1::FeatureFlag& a, const ::tokuly::admin::v1::FeatureFlag& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::FeatureFlag& a, const ::tokuly::admin::v1::FeatureFlag& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::FlagEvaluation& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.on != 0) obj["on"] = toJsonValue(value.on);
  if (static_cast<int32_t>(value.decision) != 0) obj["decision"] = toJsonValue(value.decision);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::FlagEvaluation& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("on")) fromJsonValue(json["on"], out.on);
  if (json.contains("decision")) fromJsonValue(json["decision"], out.decision);
}
inline bool operator==(const ::tokuly::admin::v1::FlagEvaluation& a, const ::tokuly::admin::v1::FlagEvaluation& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::FlagEvaluation& a, const ::tokuly::admin::v1::FlagEvaluation& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetAnnouncementRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.locale.empty()) obj["locale"] = toJsonValue(value.locale);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetAnnouncementRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("locale")) fromJsonValue(json["locale"], out.locale);
}
inline bool operator==(const ::tokuly::admin::v1::GetAnnouncementRequest& a, const ::tokuly::admin::v1::GetAnnouncementRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::GetAnnouncementRequest& a, const ::tokuly::admin::v1::GetAnnouncementRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetAnnouncementResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.announcement) obj["announcement"] = toJsonValue(*value.announcement);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetAnnouncementResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("announcement")) fromJsonValue(json["announcement"], out.announcement);
}
inline bool operator==(const ::tokuly::admin::v1::GetAnnouncementResponse& a, const ::tokuly::admin::v1::GetAnnouncementResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::GetAnnouncementResponse& a, const ::tokuly::admin::v1::GetAnnouncementResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetCaseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.case_id.empty()) obj["caseId"] = toJsonValue(value.case_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetCaseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("caseId")) fromJsonValue(json["caseId"], out.case_id);
}
inline bool operator==(const ::tokuly::admin::v1::GetCaseRequest& a, const ::tokuly::admin::v1::GetCaseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::GetCaseRequest& a, const ::tokuly::admin::v1::GetCaseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetCaseResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.moderation_case) obj["moderationCase"] = toJsonValue(*value.moderation_case);
  if (!value.reports.empty()) obj["reports"] = toJsonValue(value.reports);
  if (!value.notes.empty()) obj["notes"] = toJsonValue(value.notes);
  if (!value.actions.empty()) obj["actions"] = toJsonValue(value.actions);
  if (value.owner_record) obj["ownerRecord"] = toJsonValue(*value.owner_record);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetCaseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("moderationCase")) fromJsonValue(json["moderationCase"], out.moderation_case);
  if (json.contains("reports")) fromJsonValue(json["reports"], out.reports);
  if (json.contains("notes")) fromJsonValue(json["notes"], out.notes);
  if (json.contains("actions")) fromJsonValue(json["actions"], out.actions);
  if (json.contains("ownerRecord")) fromJsonValue(json["ownerRecord"], out.owner_record);
}
inline bool operator==(const ::tokuly::admin::v1::GetCaseResponse& a, const ::tokuly::admin::v1::GetCaseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::GetCaseResponse& a, const ::tokuly::admin::v1::GetCaseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetManagedAnnouncementRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetManagedAnnouncementRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
}
inline bool operator==(const ::tokuly::admin::v1::GetManagedAnnouncementRequest& a, const ::tokuly::admin::v1::GetManagedAnnouncementRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::GetManagedAnnouncementRequest& a, const ::tokuly::admin::v1::GetManagedAnnouncementRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetManagedAnnouncementResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.announcement) obj["announcement"] = toJsonValue(*value.announcement);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetManagedAnnouncementResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("announcement")) fromJsonValue(json["announcement"], out.announcement);
}
inline bool operator==(const ::tokuly::admin::v1::GetManagedAnnouncementResponse& a, const ::tokuly::admin::v1::GetManagedAnnouncementResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::GetManagedAnnouncementResponse& a, const ::tokuly::admin::v1::GetManagedAnnouncementResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetReportedProfileRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.case_id.empty()) obj["caseId"] = toJsonValue(value.case_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetReportedProfileRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("caseId")) fromJsonValue(json["caseId"], out.case_id);
}
inline bool operator==(const ::tokuly::admin::v1::GetReportedProfileRequest& a, const ::tokuly::admin::v1::GetReportedProfileRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::GetReportedProfileRequest& a, const ::tokuly::admin::v1::GetReportedProfileRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetReportedProfileResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.extras) obj["extras"] = toJsonValue(*value.extras);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetReportedProfileResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("extras")) fromJsonValue(json["extras"], out.extras);
}
inline bool operator==(const ::tokuly::admin::v1::GetReportedProfileResponse& a, const ::tokuly::admin::v1::GetReportedProfileResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::GetReportedProfileResponse& a, const ::tokuly::admin::v1::GetReportedProfileResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetServerStatsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetServerStatsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::admin::v1::GetServerStatsRequest& a, const ::tokuly::admin::v1::GetServerStatsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::GetServerStatsRequest& a, const ::tokuly::admin::v1::GetServerStatsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetServerStatsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.users) obj["users"] = toJsonValue(*value.users);
  if (!value.content.empty()) obj["content"] = toJsonValue(value.content);
  if (value.moderation) obj["moderation"] = toJsonValue(*value.moderation);
  if (value.queues) obj["queues"] = toJsonValue(*value.queues);
  if (!value.dependencies.empty()) obj["dependencies"] = toJsonValue(value.dependencies);
  if (value.generated_at.seconds != 0 || value.generated_at.nanos != 0) obj["generatedAt"] = toJsonValue(value.generated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetServerStatsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("users")) fromJsonValue(json["users"], out.users);
  if (json.contains("content")) fromJsonValue(json["content"], out.content);
  if (json.contains("moderation")) fromJsonValue(json["moderation"], out.moderation);
  if (json.contains("queues")) fromJsonValue(json["queues"], out.queues);
  if (json.contains("dependencies")) fromJsonValue(json["dependencies"], out.dependencies);
  if (json.contains("generatedAt")) fromJsonValue(json["generatedAt"], out.generated_at);
}
inline bool operator==(const ::tokuly::admin::v1::GetServerStatsResponse& a, const ::tokuly::admin::v1::GetServerStatsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::GetServerStatsResponse& a, const ::tokuly::admin::v1::GetServerStatsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetUserRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetUserRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::admin::v1::GetUserRequest& a, const ::tokuly::admin::v1::GetUserRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::GetUserRequest& a, const ::tokuly::admin::v1::GetUserRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::GetUserResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.moderation) obj["moderation"] = toJsonValue(*value.moderation);
  if (!value.recent_actions.empty()) obj["recentActions"] = toJsonValue(value.recent_actions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::GetUserResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("moderation")) fromJsonValue(json["moderation"], out.moderation);
  if (json.contains("recentActions")) fromJsonValue(json["recentActions"], out.recent_actions);
}
inline bool operator==(const ::tokuly::admin::v1::GetUserResponse& a, const ::tokuly::admin::v1::GetUserResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::GetUserResponse& a, const ::tokuly::admin::v1::GetUserResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListAnnouncementsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (!value.locale.empty()) obj["locale"] = toJsonValue(value.locale);
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListAnnouncementsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("locale")) fromJsonValue(json["locale"], out.locale);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
}
inline bool operator==(const ::tokuly::admin::v1::ListAnnouncementsRequest& a, const ::tokuly::admin::v1::ListAnnouncementsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListAnnouncementsRequest& a, const ::tokuly::admin::v1::ListAnnouncementsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListAnnouncementsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.announcements.empty()) obj["announcements"] = toJsonValue(value.announcements);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListAnnouncementsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("announcements")) fromJsonValue(json["announcements"], out.announcements);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::admin::v1::ListAnnouncementsResponse& a, const ::tokuly::admin::v1::ListAnnouncementsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListAnnouncementsResponse& a, const ::tokuly::admin::v1::ListAnnouncementsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListAuditLogRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (!value.actor_id.empty()) obj["actorId"] = toJsonValue(value.actor_id);
  if (!value.action.empty()) obj["action"] = toJsonValue(value.action);
  if (!value.target_type.empty()) obj["targetType"] = toJsonValue(value.target_type);
  if (!value.target_id.empty()) obj["targetId"] = toJsonValue(value.target_id);
  if (!value.target_user_id.empty()) obj["targetUserId"] = toJsonValue(value.target_user_id);
  if (value.since.seconds != 0 || value.since.nanos != 0) obj["since"] = toJsonValue(value.since);
  if (value.until.seconds != 0 || value.until.nanos != 0) obj["until"] = toJsonValue(value.until);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListAuditLogRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("actorId")) fromJsonValue(json["actorId"], out.actor_id);
  if (json.contains("action")) fromJsonValue(json["action"], out.action);
  if (json.contains("targetType")) fromJsonValue(json["targetType"], out.target_type);
  if (json.contains("targetId")) fromJsonValue(json["targetId"], out.target_id);
  if (json.contains("targetUserId")) fromJsonValue(json["targetUserId"], out.target_user_id);
  if (json.contains("since")) fromJsonValue(json["since"], out.since);
  if (json.contains("until")) fromJsonValue(json["until"], out.until);
}
inline bool operator==(const ::tokuly::admin::v1::ListAuditLogRequest& a, const ::tokuly::admin::v1::ListAuditLogRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListAuditLogRequest& a, const ::tokuly::admin::v1::ListAuditLogRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListAuditLogResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListAuditLogResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::admin::v1::ListAuditLogResponse& a, const ::tokuly::admin::v1::ListAuditLogResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListAuditLogResponse& a, const ::tokuly::admin::v1::ListAuditLogResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListCaseReportsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.case_id.empty()) obj["caseId"] = toJsonValue(value.case_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListCaseReportsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("caseId")) fromJsonValue(json["caseId"], out.case_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::admin::v1::ListCaseReportsRequest& a, const ::tokuly::admin::v1::ListCaseReportsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListCaseReportsRequest& a, const ::tokuly::admin::v1::ListCaseReportsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListCaseReportsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reports.empty()) obj["reports"] = toJsonValue(value.reports);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListCaseReportsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reports")) fromJsonValue(json["reports"], out.reports);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::admin::v1::ListCaseReportsResponse& a, const ::tokuly::admin::v1::ListCaseReportsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListCaseReportsResponse& a, const ::tokuly::admin::v1::ListCaseReportsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListCasesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (static_cast<int32_t>(value.assignee) != 0) obj["assignee"] = toJsonValue(value.assignee);
  if (!value.assignee_id.empty()) obj["assigneeId"] = toJsonValue(value.assignee_id);
  if (static_cast<int32_t>(value.subject_type) != 0) obj["subjectType"] = toJsonValue(value.subject_type);
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (!value.owner_id.empty()) obj["ownerId"] = toJsonValue(value.owner_id);
  if (static_cast<int32_t>(value.sort) != 0) obj["sort"] = toJsonValue(value.sort);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListCasesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("assignee")) fromJsonValue(json["assignee"], out.assignee);
  if (json.contains("assigneeId")) fromJsonValue(json["assigneeId"], out.assignee_id);
  if (json.contains("subjectType")) fromJsonValue(json["subjectType"], out.subject_type);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("ownerId")) fromJsonValue(json["ownerId"], out.owner_id);
  if (json.contains("sort")) fromJsonValue(json["sort"], out.sort);
}
inline bool operator==(const ::tokuly::admin::v1::ListCasesRequest& a, const ::tokuly::admin::v1::ListCasesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListCasesRequest& a, const ::tokuly::admin::v1::ListCasesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListCasesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.cases.empty()) obj["cases"] = toJsonValue(value.cases);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListCasesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("cases")) fromJsonValue(json["cases"], out.cases);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::admin::v1::ListCasesResponse& a, const ::tokuly::admin::v1::ListCasesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListCasesResponse& a, const ::tokuly::admin::v1::ListCasesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListDeadLettersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.consumer_prefix.empty()) obj["consumerPrefix"] = toJsonValue(value.consumer_prefix);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListDeadLettersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("consumerPrefix")) fromJsonValue(json["consumerPrefix"], out.consumer_prefix);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::admin::v1::ListDeadLettersRequest& a, const ::tokuly::admin::v1::ListDeadLettersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListDeadLettersRequest& a, const ::tokuly::admin::v1::ListDeadLettersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListDeadLettersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.letters.empty()) obj["letters"] = toJsonValue(value.letters);
  if (value.total != 0) obj["total"] = toJsonValue(value.total);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListDeadLettersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("letters")) fromJsonValue(json["letters"], out.letters);
  if (json.contains("total")) fromJsonValue(json["total"], out.total);
}
inline bool operator==(const ::tokuly::admin::v1::ListDeadLettersResponse& a, const ::tokuly::admin::v1::ListDeadLettersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListDeadLettersResponse& a, const ::tokuly::admin::v1::ListDeadLettersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListFlagsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListFlagsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
}
inline bool operator==(const ::tokuly::admin::v1::ListFlagsRequest& a, const ::tokuly::admin::v1::ListFlagsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListFlagsRequest& a, const ::tokuly::admin::v1::ListFlagsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListFlagsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.flags.empty()) obj["flags"] = toJsonValue(value.flags);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListFlagsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("flags")) fromJsonValue(json["flags"], out.flags);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::admin::v1::ListFlagsResponse& a, const ::tokuly::admin::v1::ListFlagsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListFlagsResponse& a, const ::tokuly::admin::v1::ListFlagsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListManagedAnnouncementsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListManagedAnnouncementsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
}
inline bool operator==(const ::tokuly::admin::v1::ListManagedAnnouncementsRequest& a, const ::tokuly::admin::v1::ListManagedAnnouncementsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListManagedAnnouncementsRequest& a, const ::tokuly::admin::v1::ListManagedAnnouncementsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListManagedAnnouncementsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.announcements.empty()) obj["announcements"] = toJsonValue(value.announcements);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListManagedAnnouncementsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("announcements")) fromJsonValue(json["announcements"], out.announcements);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::admin::v1::ListManagedAnnouncementsResponse& a, const ::tokuly::admin::v1::ListManagedAnnouncementsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListManagedAnnouncementsResponse& a, const ::tokuly::admin::v1::ListManagedAnnouncementsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListModerationActionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.moderator_id.empty()) obj["moderatorId"] = toJsonValue(value.moderator_id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.case_id.empty()) obj["caseId"] = toJsonValue(value.case_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListModerationActionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("moderatorId")) fromJsonValue(json["moderatorId"], out.moderator_id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("caseId")) fromJsonValue(json["caseId"], out.case_id);
}
inline bool operator==(const ::tokuly::admin::v1::ListModerationActionsRequest& a, const ::tokuly::admin::v1::ListModerationActionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListModerationActionsRequest& a, const ::tokuly::admin::v1::ListModerationActionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListModerationActionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.actions.empty()) obj["actions"] = toJsonValue(value.actions);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListModerationActionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("actions")) fromJsonValue(json["actions"], out.actions);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::admin::v1::ListModerationActionsResponse& a, const ::tokuly::admin::v1::ListModerationActionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListModerationActionsResponse& a, const ::tokuly::admin::v1::ListModerationActionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListServerSettingChangesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (!value.section.empty()) obj["section"] = toJsonValue(value.section);
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListServerSettingChangesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("section")) fromJsonValue(json["section"], out.section);
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
}
inline bool operator==(const ::tokuly::admin::v1::ListServerSettingChangesRequest& a, const ::tokuly::admin::v1::ListServerSettingChangesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListServerSettingChangesRequest& a, const ::tokuly::admin::v1::ListServerSettingChangesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListServerSettingChangesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.changes.empty()) obj["changes"] = toJsonValue(value.changes);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListServerSettingChangesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("changes")) fromJsonValue(json["changes"], out.changes);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::admin::v1::ListServerSettingChangesResponse& a, const ::tokuly::admin::v1::ListServerSettingChangesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListServerSettingChangesResponse& a, const ::tokuly::admin::v1::ListServerSettingChangesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListServerSettingsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListServerSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::admin::v1::ListServerSettingsRequest& a, const ::tokuly::admin::v1::ListServerSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListServerSettingsRequest& a, const ::tokuly::admin::v1::ListServerSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ListServerSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.settings.empty()) obj["settings"] = toJsonValue(value.settings);
  if (!value.file_path.empty()) obj["filePath"] = toJsonValue(value.file_path);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ListServerSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
  if (json.contains("filePath")) fromJsonValue(json["filePath"], out.file_path);
}
inline bool operator==(const ::tokuly::admin::v1::ListServerSettingsResponse& a, const ::tokuly::admin::v1::ListServerSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ListServerSettingsResponse& a, const ::tokuly::admin::v1::ListServerSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::LocalizedText& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.ja.empty()) obj["ja"] = toJsonValue(value.ja);
  if (!value.en.empty()) obj["en"] = toJsonValue(value.en);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::LocalizedText& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("ja")) fromJsonValue(json["ja"], out.ja);
  if (json.contains("en")) fromJsonValue(json["en"], out.en);
}
inline bool operator==(const ::tokuly::admin::v1::LocalizedText& a, const ::tokuly::admin::v1::LocalizedText& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::LocalizedText& a, const ::tokuly::admin::v1::LocalizedText& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ManagedAnnouncement& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.summary) obj["summary"] = toJsonValue(*value.summary);
  if (value.body) obj["body"] = toJsonValue(*value.body);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (value.pinned != 0) obj["pinned"] = toJsonValue(value.pinned);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.published_at.seconds != 0 || value.published_at.nanos != 0) obj["publishedAt"] = toJsonValue(value.published_at);
  if (value.notify_users != 0) obj["notifyUsers"] = toJsonValue(value.notify_users);
  if (value.notified_at.seconds != 0 || value.notified_at.nanos != 0) obj["notifiedAt"] = toJsonValue(value.notified_at);
  if (value.notified_count != 0) obj["notifiedCount"] = toJsonValue(value.notified_count);
  if (value.author) obj["author"] = toJsonValue(*value.author);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ManagedAnnouncement& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("summary")) fromJsonValue(json["summary"], out.summary);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("pinned")) fromJsonValue(json["pinned"], out.pinned);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("publishedAt")) fromJsonValue(json["publishedAt"], out.published_at);
  if (json.contains("notifyUsers")) fromJsonValue(json["notifyUsers"], out.notify_users);
  if (json.contains("notifiedAt")) fromJsonValue(json["notifiedAt"], out.notified_at);
  if (json.contains("notifiedCount")) fromJsonValue(json["notifiedCount"], out.notified_count);
  if (json.contains("author")) fromJsonValue(json["author"], out.author);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::admin::v1::ManagedAnnouncement& a, const ::tokuly::admin::v1::ManagedAnnouncement& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ManagedAnnouncement& a, const ::tokuly::admin::v1::ManagedAnnouncement& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ModerationAction& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (value.moderator) obj["moderator"] = toJsonValue(*value.moderator);
  if (value.target_user) obj["targetUser"] = toJsonValue(*value.target_user);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.subject_title.empty()) obj["subjectTitle"] = toJsonValue(value.subject_title);
  if (!value.case_id.empty()) obj["caseId"] = toJsonValue(value.case_id);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.target_withheld != 0) obj["targetWithheld"] = toJsonValue(value.target_withheld);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ModerationAction& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("moderator")) fromJsonValue(json["moderator"], out.moderator);
  if (json.contains("targetUser")) fromJsonValue(json["targetUser"], out.target_user);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("subjectTitle")) fromJsonValue(json["subjectTitle"], out.subject_title);
  if (json.contains("caseId")) fromJsonValue(json["caseId"], out.case_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("targetWithheld")) fromJsonValue(json["targetWithheld"], out.target_withheld);
}
inline bool operator==(const ::tokuly::admin::v1::ModerationAction& a, const ::tokuly::admin::v1::ModerationAction& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ModerationAction& a, const ::tokuly::admin::v1::ModerationAction& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ModerationCase& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.subject_title.empty()) obj["subjectTitle"] = toJsonValue(value.subject_title);
  if (!value.subject_path.empty()) obj["subjectPath"] = toJsonValue(value.subject_path);
  if (value.subject_owner) obj["subjectOwner"] = toJsonValue(*value.subject_owner);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.report_count != 0) obj["reportCount"] = toJsonValue(value.report_count);
  if (!value.categories.empty()) obj["categories"] = toJsonValue(value.categories);
  if (value.assignee) obj["assignee"] = toJsonValue(*value.assignee);
  if (value.assigned_at.seconds != 0 || value.assigned_at.nanos != 0) obj["assignedAt"] = toJsonValue(value.assigned_at);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.last_reported_at.seconds != 0 || value.last_reported_at.nanos != 0) obj["lastReportedAt"] = toJsonValue(value.last_reported_at);
  if (static_cast<int32_t>(value.resolution) != 0) obj["resolution"] = toJsonValue(value.resolution);
  if (value.content_removed != 0) obj["contentRemoved"] = toJsonValue(value.content_removed);
  if (!value.resolution_reason.empty()) obj["resolutionReason"] = toJsonValue(value.resolution_reason);
  if (value.resolved_by) obj["resolvedBy"] = toJsonValue(*value.resolved_by);
  if (value.resolved_at.seconds != 0 || value.resolved_at.nanos != 0) obj["resolvedAt"] = toJsonValue(value.resolved_at);
  if (value.owner_withheld != 0) obj["ownerWithheld"] = toJsonValue(value.owner_withheld);
  if (value.conflict_of_interest != 0) obj["conflictOfInterest"] = toJsonValue(value.conflict_of_interest);
  if (value.about_you != 0) obj["aboutYou"] = toJsonValue(value.about_you);
  if (!value.reported_content.empty()) obj["reportedContent"] = toJsonValue(value.reported_content);
  if (value.current_subject) obj["currentSubject"] = toJsonValue(*value.current_subject);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ModerationCase& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("subjectTitle")) fromJsonValue(json["subjectTitle"], out.subject_title);
  if (json.contains("subjectPath")) fromJsonValue(json["subjectPath"], out.subject_path);
  if (json.contains("subjectOwner")) fromJsonValue(json["subjectOwner"], out.subject_owner);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("reportCount")) fromJsonValue(json["reportCount"], out.report_count);
  if (json.contains("categories")) fromJsonValue(json["categories"], out.categories);
  if (json.contains("assignee")) fromJsonValue(json["assignee"], out.assignee);
  if (json.contains("assignedAt")) fromJsonValue(json["assignedAt"], out.assigned_at);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("lastReportedAt")) fromJsonValue(json["lastReportedAt"], out.last_reported_at);
  if (json.contains("resolution")) fromJsonValue(json["resolution"], out.resolution);
  if (json.contains("contentRemoved")) fromJsonValue(json["contentRemoved"], out.content_removed);
  if (json.contains("resolutionReason")) fromJsonValue(json["resolutionReason"], out.resolution_reason);
  if (json.contains("resolvedBy")) fromJsonValue(json["resolvedBy"], out.resolved_by);
  if (json.contains("resolvedAt")) fromJsonValue(json["resolvedAt"], out.resolved_at);
  if (json.contains("ownerWithheld")) fromJsonValue(json["ownerWithheld"], out.owner_withheld);
  if (json.contains("conflictOfInterest")) fromJsonValue(json["conflictOfInterest"], out.conflict_of_interest);
  if (json.contains("aboutYou")) fromJsonValue(json["aboutYou"], out.about_you);
  if (json.contains("reportedContent")) fromJsonValue(json["reportedContent"], out.reported_content);
  if (json.contains("currentSubject")) fromJsonValue(json["currentSubject"], out.current_subject);
}
inline bool operator==(const ::tokuly::admin::v1::ModerationCase& a, const ::tokuly::admin::v1::ModerationCase& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ModerationCase& a, const ::tokuly::admin::v1::ModerationCase& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ModerationStats& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.open_cases != 0) obj["openCases"] = toJsonValue(value.open_cases);
  if (value.unassigned_cases != 0) obj["unassignedCases"] = toJsonValue(value.unassigned_cases);
  if (value.reports_24h != 0) obj["reports24h"] = toJsonValue(value.reports_24h);
  if (value.resolved_7d != 0) obj["resolved7d"] = toJsonValue(value.resolved_7d);
  if (value.oldest_open_case_at.seconds != 0 || value.oldest_open_case_at.nanos != 0) obj["oldestOpenCaseAt"] = toJsonValue(value.oldest_open_case_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ModerationStats& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("openCases")) fromJsonValue(json["openCases"], out.open_cases);
  if (json.contains("unassignedCases")) fromJsonValue(json["unassignedCases"], out.unassigned_cases);
  if (json.contains("reports24h")) fromJsonValue(json["reports24h"], out.reports_24h);
  if (json.contains("resolved7d")) fromJsonValue(json["resolved7d"], out.resolved_7d);
  if (json.contains("oldestOpenCaseAt")) fromJsonValue(json["oldestOpenCaseAt"], out.oldest_open_case_at);
}
inline bool operator==(const ::tokuly::admin::v1::ModerationStats& a, const ::tokuly::admin::v1::ModerationStats& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ModerationStats& a, const ::tokuly::admin::v1::ModerationStats& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::PublishAnnouncementRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.publish_at.seconds != 0 || value.publish_at.nanos != 0) obj["publishAt"] = toJsonValue(value.publish_at);
  if (value.notify_users != 0) obj["notifyUsers"] = toJsonValue(value.notify_users);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::PublishAnnouncementRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("publishAt")) fromJsonValue(json["publishAt"], out.publish_at);
  if (json.contains("notifyUsers")) fromJsonValue(json["notifyUsers"], out.notify_users);
}
inline bool operator==(const ::tokuly::admin::v1::PublishAnnouncementRequest& a, const ::tokuly::admin::v1::PublishAnnouncementRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::PublishAnnouncementRequest& a, const ::tokuly::admin::v1::PublishAnnouncementRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::PublishAnnouncementResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.announcement) obj["announcement"] = toJsonValue(*value.announcement);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::PublishAnnouncementResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("announcement")) fromJsonValue(json["announcement"], out.announcement);
}
inline bool operator==(const ::tokuly::admin::v1::PublishAnnouncementResponse& a, const ::tokuly::admin::v1::PublishAnnouncementResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::PublishAnnouncementResponse& a, const ::tokuly::admin::v1::PublishAnnouncementResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::QueueStats& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.outbox_pending != 0) obj["outboxPending"] = toJsonValue(value.outbox_pending);
  if (value.outbox_oldest_age_seconds != 0) obj["outboxOldestAgeSeconds"] = toJsonValue(value.outbox_oldest_age_seconds);
  if (!value.streams.empty()) obj["streams"] = toJsonValue(value.streams);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::QueueStats& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("outboxPending")) fromJsonValue(json["outboxPending"], out.outbox_pending);
  if (json.contains("outboxOldestAgeSeconds")) fromJsonValue(json["outboxOldestAgeSeconds"], out.outbox_oldest_age_seconds);
  if (json.contains("streams")) fromJsonValue(json["streams"], out.streams);
}
inline bool operator==(const ::tokuly::admin::v1::QueueStats& a, const ::tokuly::admin::v1::QueueStats& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::QueueStats& a, const ::tokuly::admin::v1::QueueStats& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::RedriveDeadLettersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.consumer_prefix.empty()) obj["consumerPrefix"] = toJsonValue(value.consumer_prefix);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::RedriveDeadLettersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("consumerPrefix")) fromJsonValue(json["consumerPrefix"], out.consumer_prefix);
}
inline bool operator==(const ::tokuly::admin::v1::RedriveDeadLettersRequest& a, const ::tokuly::admin::v1::RedriveDeadLettersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::RedriveDeadLettersRequest& a, const ::tokuly::admin::v1::RedriveDeadLettersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::RedriveDeadLettersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.sent != 0) obj["sent"] = toJsonValue(value.sent);
  if (value.failed != 0) obj["failed"] = toJsonValue(value.failed);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::RedriveDeadLettersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sent")) fromJsonValue(json["sent"], out.sent);
  if (json.contains("failed")) fromJsonValue(json["failed"], out.failed);
}
inline bool operator==(const ::tokuly::admin::v1::RedriveDeadLettersResponse& a, const ::tokuly::admin::v1::RedriveDeadLettersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::RedriveDeadLettersResponse& a, const ::tokuly::admin::v1::RedriveDeadLettersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ReopenCaseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.case_id.empty()) obj["caseId"] = toJsonValue(value.case_id);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ReopenCaseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("caseId")) fromJsonValue(json["caseId"], out.case_id);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::admin::v1::ReopenCaseRequest& a, const ::tokuly::admin::v1::ReopenCaseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ReopenCaseRequest& a, const ::tokuly::admin::v1::ReopenCaseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ReopenCaseResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.moderation_case) obj["moderationCase"] = toJsonValue(*value.moderation_case);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ReopenCaseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("moderationCase")) fromJsonValue(json["moderationCase"], out.moderation_case);
}
inline bool operator==(const ::tokuly::admin::v1::ReopenCaseResponse& a, const ::tokuly::admin::v1::ReopenCaseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ReopenCaseResponse& a, const ::tokuly::admin::v1::ReopenCaseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ResolveCaseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.case_id.empty()) obj["caseId"] = toJsonValue(value.case_id);
  if (static_cast<int32_t>(value.action) != 0) obj["action"] = toJsonValue(value.action);
  if (value.remove_content != 0) obj["removeContent"] = toJsonValue(value.remove_content);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  if (value.suspension_seconds != 0) obj["suspensionSeconds"] = toJsonValue(value.suspension_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ResolveCaseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("caseId")) fromJsonValue(json["caseId"], out.case_id);
  if (json.contains("action")) fromJsonValue(json["action"], out.action);
  if (json.contains("removeContent")) fromJsonValue(json["removeContent"], out.remove_content);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("suspensionSeconds")) fromJsonValue(json["suspensionSeconds"], out.suspension_seconds);
}
inline bool operator==(const ::tokuly::admin::v1::ResolveCaseRequest& a, const ::tokuly::admin::v1::ResolveCaseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ResolveCaseRequest& a, const ::tokuly::admin::v1::ResolveCaseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ResolveCaseResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.moderation_case) obj["moderationCase"] = toJsonValue(*value.moderation_case);
  if (!value.actions.empty()) obj["actions"] = toJsonValue(value.actions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ResolveCaseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("moderationCase")) fromJsonValue(json["moderationCase"], out.moderation_case);
  if (json.contains("actions")) fromJsonValue(json["actions"], out.actions);
}
inline bool operator==(const ::tokuly::admin::v1::ResolveCaseResponse& a, const ::tokuly::admin::v1::ResolveCaseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ResolveCaseResponse& a, const ::tokuly::admin::v1::ResolveCaseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::RevokeUserSessionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::RevokeUserSessionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::admin::v1::RevokeUserSessionsRequest& a, const ::tokuly::admin::v1::RevokeUserSessionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::RevokeUserSessionsRequest& a, const ::tokuly::admin::v1::RevokeUserSessionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::RevokeUserSessionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.revoked_count != 0) obj["revokedCount"] = toJsonValue(value.revoked_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::RevokeUserSessionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("revokedCount")) fromJsonValue(json["revokedCount"], out.revoked_count);
}
inline bool operator==(const ::tokuly::admin::v1::RevokeUserSessionsResponse& a, const ::tokuly::admin::v1::RevokeUserSessionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::RevokeUserSessionsResponse& a, const ::tokuly::admin::v1::RevokeUserSessionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SearchUsersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (!value.role.empty()) obj["role"] = toJsonValue(value.role);
  if (value.verified_only != 0) obj["verifiedOnly"] = toJsonValue(value.verified_only);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SearchUsersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("role")) fromJsonValue(json["role"], out.role);
  if (json.contains("verifiedOnly")) fromJsonValue(json["verifiedOnly"], out.verified_only);
}
inline bool operator==(const ::tokuly::admin::v1::SearchUsersRequest& a, const ::tokuly::admin::v1::SearchUsersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::SearchUsersRequest& a, const ::tokuly::admin::v1::SearchUsersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SearchUsersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.users.empty()) obj["users"] = toJsonValue(value.users);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SearchUsersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("users")) fromJsonValue(json["users"], out.users);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::admin::v1::SearchUsersResponse& a, const ::tokuly::admin::v1::SearchUsersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::SearchUsersResponse& a, const ::tokuly::admin::v1::SearchUsersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ServerSetting& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.section.empty()) obj["section"] = toJsonValue(value.section);
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (!value.env.empty()) obj["env"] = toJsonValue(value.env);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (!value.choices.empty()) obj["choices"] = toJsonValue(value.choices);
  if (value.default_value) obj["defaultValue"] = toJsonValue(*value.default_value);
  if (value.value) obj["value"] = toJsonValue(*value.value);
  if (static_cast<int32_t>(value.source) != 0) obj["source"] = toJsonValue(value.source);
  if (value.secret != 0) obj["secret"] = toJsonValue(value.secret);
  if (value.secret_set != 0) obj["secretSet"] = toJsonValue(value.secret_set);
  if (!value.secret_last4.empty()) obj["secretLast4"] = toJsonValue(value.secret_last4);
  if (static_cast<int32_t>(value.lock) != 0) obj["lock"] = toJsonValue(value.lock);
  if (!value.managed_at.empty()) obj["managedAt"] = toJsonValue(value.managed_at);
  if (value.live != 0) obj["live"] = toJsonValue(value.live);
  if (!value.processes.empty()) obj["processes"] = toJsonValue(value.processes);
  if (value.restart_pending != 0) obj["restartPending"] = toJsonValue(value.restart_pending);
  if (value.console_value) obj["consoleValue"] = toJsonValue(*value.console_value);
  if (value.console_secret_set != 0) obj["consoleSecretSet"] = toJsonValue(value.console_secret_set);
  if (!value.console_rejected.empty()) obj["consoleRejected"] = toJsonValue(value.console_rejected);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ServerSetting& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("section")) fromJsonValue(json["section"], out.section);
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("env")) fromJsonValue(json["env"], out.env);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("choices")) fromJsonValue(json["choices"], out.choices);
  if (json.contains("defaultValue")) fromJsonValue(json["defaultValue"], out.default_value);
  if (json.contains("value")) fromJsonValue(json["value"], out.value);
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("secret")) fromJsonValue(json["secret"], out.secret);
  if (json.contains("secretSet")) fromJsonValue(json["secretSet"], out.secret_set);
  if (json.contains("secretLast4")) fromJsonValue(json["secretLast4"], out.secret_last4);
  if (json.contains("lock")) fromJsonValue(json["lock"], out.lock);
  if (json.contains("managedAt")) fromJsonValue(json["managedAt"], out.managed_at);
  if (json.contains("live")) fromJsonValue(json["live"], out.live);
  if (json.contains("processes")) fromJsonValue(json["processes"], out.processes);
  if (json.contains("restartPending")) fromJsonValue(json["restartPending"], out.restart_pending);
  if (json.contains("consoleValue")) fromJsonValue(json["consoleValue"], out.console_value);
  if (json.contains("consoleSecretSet")) fromJsonValue(json["consoleSecretSet"], out.console_secret_set);
  if (json.contains("consoleRejected")) fromJsonValue(json["consoleRejected"], out.console_rejected);
}
inline bool operator==(const ::tokuly::admin::v1::ServerSetting& a, const ::tokuly::admin::v1::ServerSetting& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ServerSetting& a, const ::tokuly::admin::v1::ServerSetting& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::ServerSettingChange& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.section.empty()) obj["section"] = toJsonValue(value.section);
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (value.old_value) obj["oldValue"] = toJsonValue(*value.old_value);
  if (value.new_value) obj["newValue"] = toJsonValue(*value.new_value);
  if (value.secret != 0) obj["secret"] = toJsonValue(value.secret);
  if (value.actor) obj["actor"] = toJsonValue(*value.actor);
  if (value.changed_at.seconds != 0 || value.changed_at.nanos != 0) obj["changedAt"] = toJsonValue(value.changed_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::ServerSettingChange& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("section")) fromJsonValue(json["section"], out.section);
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("oldValue")) fromJsonValue(json["oldValue"], out.old_value);
  if (json.contains("newValue")) fromJsonValue(json["newValue"], out.new_value);
  if (json.contains("secret")) fromJsonValue(json["secret"], out.secret);
  if (json.contains("actor")) fromJsonValue(json["actor"], out.actor);
  if (json.contains("changedAt")) fromJsonValue(json["changedAt"], out.changed_at);
}
inline bool operator==(const ::tokuly::admin::v1::ServerSettingChange& a, const ::tokuly::admin::v1::ServerSettingChange& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::ServerSettingChange& a, const ::tokuly::admin::v1::ServerSettingChange& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SetUserRolesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.roles.empty()) obj["roles"] = toJsonValue(value.roles);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SetUserRolesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("roles")) fromJsonValue(json["roles"], out.roles);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::admin::v1::SetUserRolesRequest& a, const ::tokuly::admin::v1::SetUserRolesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::SetUserRolesRequest& a, const ::tokuly::admin::v1::SetUserRolesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SetUserRolesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SetUserRolesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
}
inline bool operator==(const ::tokuly::admin::v1::SetUserRolesResponse& a, const ::tokuly::admin::v1::SetUserRolesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::SetUserRolesResponse& a, const ::tokuly::admin::v1::SetUserRolesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SetUserVerifiedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.verified != 0) obj["verified"] = toJsonValue(value.verified);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SetUserVerifiedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("verified")) fromJsonValue(json["verified"], out.verified);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::admin::v1::SetUserVerifiedRequest& a, const ::tokuly::admin::v1::SetUserVerifiedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::SetUserVerifiedRequest& a, const ::tokuly::admin::v1::SetUserVerifiedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SetUserVerifiedResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SetUserVerifiedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
}
inline bool operator==(const ::tokuly::admin::v1::SetUserVerifiedResponse& a, const ::tokuly::admin::v1::SetUserVerifiedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::SetUserVerifiedResponse& a, const ::tokuly::admin::v1::SetUserVerifiedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::StreamStats& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.messages != 0) obj["messages"] = toJsonValue(value.messages);
  if (value.bytes != 0) obj["bytes"] = toJsonValue(value.bytes);
  if (!value.consumers.empty()) obj["consumers"] = toJsonValue(value.consumers);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::StreamStats& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("messages")) fromJsonValue(json["messages"], out.messages);
  if (json.contains("bytes")) fromJsonValue(json["bytes"], out.bytes);
  if (json.contains("consumers")) fromJsonValue(json["consumers"], out.consumers);
}
inline bool operator==(const ::tokuly::admin::v1::StreamStats& a, const ::tokuly::admin::v1::StreamStats& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::StreamStats& a, const ::tokuly::admin::v1::StreamStats& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SuspendUserRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  if (value.permanent != 0) obj["permanent"] = toJsonValue(value.permanent);
  if (value.suspension_seconds != 0) obj["suspensionSeconds"] = toJsonValue(value.suspension_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SuspendUserRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
  if (json.contains("permanent")) fromJsonValue(json["permanent"], out.permanent);
  if (json.contains("suspensionSeconds")) fromJsonValue(json["suspensionSeconds"], out.suspension_seconds);
}
inline bool operator==(const ::tokuly::admin::v1::SuspendUserRequest& a, const ::tokuly::admin::v1::SuspendUserRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::SuspendUserRequest& a, const ::tokuly::admin::v1::SuspendUserRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::SuspendUserResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.action) obj["action"] = toJsonValue(*value.action);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::SuspendUserResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("action")) fromJsonValue(json["action"], out.action);
}
inline bool operator==(const ::tokuly::admin::v1::SuspendUserResponse& a, const ::tokuly::admin::v1::SuspendUserResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::SuspendUserResponse& a, const ::tokuly::admin::v1::SuspendUserResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::Suspension& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (value.moderator) obj["moderator"] = toJsonValue(*value.moderator);
  if (value.started_at.seconds != 0 || value.started_at.nanos != 0) obj["startedAt"] = toJsonValue(value.started_at);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (value.permanent != 0) obj["permanent"] = toJsonValue(value.permanent);
  if (!value.case_id.empty()) obj["caseId"] = toJsonValue(value.case_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::Suspension& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("moderator")) fromJsonValue(json["moderator"], out.moderator);
  if (json.contains("startedAt")) fromJsonValue(json["startedAt"], out.started_at);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("permanent")) fromJsonValue(json["permanent"], out.permanent);
  if (json.contains("caseId")) fromJsonValue(json["caseId"], out.case_id);
}
inline bool operator==(const ::tokuly::admin::v1::Suspension& a, const ::tokuly::admin::v1::Suspension& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::Suspension& a, const ::tokuly::admin::v1::Suspension& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::TakedownContentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::TakedownContentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::admin::v1::TakedownContentRequest& a, const ::tokuly::admin::v1::TakedownContentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::TakedownContentRequest& a, const ::tokuly::admin::v1::TakedownContentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::TakedownContentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.action) obj["action"] = toJsonValue(*value.action);
  if (value.resolved_case) obj["resolvedCase"] = toJsonValue(*value.resolved_case);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::TakedownContentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("action")) fromJsonValue(json["action"], out.action);
  if (json.contains("resolvedCase")) fromJsonValue(json["resolvedCase"], out.resolved_case);
}
inline bool operator==(const ::tokuly::admin::v1::TakedownContentResponse& a, const ::tokuly::admin::v1::TakedownContentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::TakedownContentResponse& a, const ::tokuly::admin::v1::TakedownContentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UnpublishAnnouncementRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UnpublishAnnouncementRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
}
inline bool operator==(const ::tokuly::admin::v1::UnpublishAnnouncementRequest& a, const ::tokuly::admin::v1::UnpublishAnnouncementRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::UnpublishAnnouncementRequest& a, const ::tokuly::admin::v1::UnpublishAnnouncementRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UnpublishAnnouncementResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.announcement) obj["announcement"] = toJsonValue(*value.announcement);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UnpublishAnnouncementResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("announcement")) fromJsonValue(json["announcement"], out.announcement);
}
inline bool operator==(const ::tokuly::admin::v1::UnpublishAnnouncementResponse& a, const ::tokuly::admin::v1::UnpublishAnnouncementResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::UnpublishAnnouncementResponse& a, const ::tokuly::admin::v1::UnpublishAnnouncementResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UnsuspendUserRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UnsuspendUserRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::admin::v1::UnsuspendUserRequest& a, const ::tokuly::admin::v1::UnsuspendUserRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::UnsuspendUserRequest& a, const ::tokuly::admin::v1::UnsuspendUserRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UnsuspendUserResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UnsuspendUserResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
}
inline bool operator==(const ::tokuly::admin::v1::UnsuspendUserResponse& a, const ::tokuly::admin::v1::UnsuspendUserResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::UnsuspendUserResponse& a, const ::tokuly::admin::v1::UnsuspendUserResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UpdateAnnouncementRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.category) obj["category"] = toJsonValue(*value.category);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.summary) obj["summary"] = toJsonValue(*value.summary);
  if (value.body) obj["body"] = toJsonValue(*value.body);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (value.clear_image != 0) obj["clearImage"] = toJsonValue(value.clear_image);
  if (value.pinned) obj["pinned"] = toJsonValue(*value.pinned);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UpdateAnnouncementRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("summary")) fromJsonValue(json["summary"], out.summary);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("clearImage")) fromJsonValue(json["clearImage"], out.clear_image);
  if (json.contains("pinned")) fromJsonValue(json["pinned"], out.pinned);
}
inline bool operator==(const ::tokuly::admin::v1::UpdateAnnouncementRequest& a, const ::tokuly::admin::v1::UpdateAnnouncementRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::UpdateAnnouncementRequest& a, const ::tokuly::admin::v1::UpdateAnnouncementRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UpdateAnnouncementResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.announcement) obj["announcement"] = toJsonValue(*value.announcement);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UpdateAnnouncementResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("announcement")) fromJsonValue(json["announcement"], out.announcement);
}
inline bool operator==(const ::tokuly::admin::v1::UpdateAnnouncementResponse& a, const ::tokuly::admin::v1::UpdateAnnouncementResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::UpdateAnnouncementResponse& a, const ::tokuly::admin::v1::UpdateAnnouncementResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UpdateFlagRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (value.enabled) obj["enabled"] = toJsonValue(*value.enabled);
  if (value.rollout_percent) obj["rolloutPercent"] = toJsonValue(*value.rollout_percent);
  if (!value.add_allow_user_ids.empty()) obj["addAllowUserIds"] = toJsonValue(value.add_allow_user_ids);
  if (!value.remove_allow_user_ids.empty()) obj["removeAllowUserIds"] = toJsonValue(value.remove_allow_user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UpdateFlagRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
  if (json.contains("rolloutPercent")) fromJsonValue(json["rolloutPercent"], out.rollout_percent);
  if (json.contains("addAllowUserIds")) fromJsonValue(json["addAllowUserIds"], out.add_allow_user_ids);
  if (json.contains("removeAllowUserIds")) fromJsonValue(json["removeAllowUserIds"], out.remove_allow_user_ids);
}
inline bool operator==(const ::tokuly::admin::v1::UpdateFlagRequest& a, const ::tokuly::admin::v1::UpdateFlagRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::UpdateFlagRequest& a, const ::tokuly::admin::v1::UpdateFlagRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UpdateFlagResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.flag) obj["flag"] = toJsonValue(*value.flag);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UpdateFlagResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("flag")) fromJsonValue(json["flag"], out.flag);
}
inline bool operator==(const ::tokuly::admin::v1::UpdateFlagResponse& a, const ::tokuly::admin::v1::UpdateFlagResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::UpdateFlagResponse& a, const ::tokuly::admin::v1::UpdateFlagResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UpdateServerSettingRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.section.empty()) obj["section"] = toJsonValue(value.section);
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (!value.value.empty()) obj["value"] = toJsonValue(value.value);
  if (value.reset != 0) obj["reset"] = toJsonValue(value.reset);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UpdateServerSettingRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("section")) fromJsonValue(json["section"], out.section);
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("value")) fromJsonValue(json["value"], out.value);
  if (json.contains("reset")) fromJsonValue(json["reset"], out.reset);
}
inline bool operator==(const ::tokuly::admin::v1::UpdateServerSettingRequest& a, const ::tokuly::admin::v1::UpdateServerSettingRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::UpdateServerSettingRequest& a, const ::tokuly::admin::v1::UpdateServerSettingRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UpdateServerSettingResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.setting) obj["setting"] = toJsonValue(*value.setting);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UpdateServerSettingResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("setting")) fromJsonValue(json["setting"], out.setting);
}
inline bool operator==(const ::tokuly::admin::v1::UpdateServerSettingResponse& a, const ::tokuly::admin::v1::UpdateServerSettingResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::UpdateServerSettingResponse& a, const ::tokuly::admin::v1::UpdateServerSettingResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UserModerationSummary& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.reports_received != 0) obj["reportsReceived"] = toJsonValue(value.reports_received);
  if (value.reports_filed != 0) obj["reportsFiled"] = toJsonValue(value.reports_filed);
  if (value.open_cases != 0) obj["openCases"] = toJsonValue(value.open_cases);
  if (value.warnings != 0) obj["warnings"] = toJsonValue(value.warnings);
  if (value.content_removals != 0) obj["contentRemovals"] = toJsonValue(value.content_removals);
  if (value.suspensions != 0) obj["suspensions"] = toJsonValue(value.suspensions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UserModerationSummary& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reportsReceived")) fromJsonValue(json["reportsReceived"], out.reports_received);
  if (json.contains("reportsFiled")) fromJsonValue(json["reportsFiled"], out.reports_filed);
  if (json.contains("openCases")) fromJsonValue(json["openCases"], out.open_cases);
  if (json.contains("warnings")) fromJsonValue(json["warnings"], out.warnings);
  if (json.contains("contentRemovals")) fromJsonValue(json["contentRemovals"], out.content_removals);
  if (json.contains("suspensions")) fromJsonValue(json["suspensions"], out.suspensions);
}
inline bool operator==(const ::tokuly::admin::v1::UserModerationSummary& a, const ::tokuly::admin::v1::UserModerationSummary& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::UserModerationSummary& a, const ::tokuly::admin::v1::UserModerationSummary& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::UserStats& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.total != 0) obj["total"] = toJsonValue(value.total);
  if (value.new_today != 0) obj["newToday"] = toJsonValue(value.new_today);
  if (value.new_7d != 0) obj["new7d"] = toJsonValue(value.new_7d);
  if (value.active_sessions != 0) obj["activeSessions"] = toJsonValue(value.active_sessions);
  if (value.active_today != 0) obj["activeToday"] = toJsonValue(value.active_today);
  if (value.active_7d != 0) obj["active7d"] = toJsonValue(value.active_7d);
  if (value.active_30d != 0) obj["active30d"] = toJsonValue(value.active_30d);
  if (value.suspended != 0) obj["suspended"] = toJsonValue(value.suspended);
  if (value.deletion_scheduled != 0) obj["deletionScheduled"] = toJsonValue(value.deletion_scheduled);
  if (value.verified != 0) obj["verified"] = toJsonValue(value.verified);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::UserStats& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("total")) fromJsonValue(json["total"], out.total);
  if (json.contains("newToday")) fromJsonValue(json["newToday"], out.new_today);
  if (json.contains("new7d")) fromJsonValue(json["new7d"], out.new_7d);
  if (json.contains("activeSessions")) fromJsonValue(json["activeSessions"], out.active_sessions);
  if (json.contains("activeToday")) fromJsonValue(json["activeToday"], out.active_today);
  if (json.contains("active7d")) fromJsonValue(json["active7d"], out.active_7d);
  if (json.contains("active30d")) fromJsonValue(json["active30d"], out.active_30d);
  if (json.contains("suspended")) fromJsonValue(json["suspended"], out.suspended);
  if (json.contains("deletionScheduled")) fromJsonValue(json["deletionScheduled"], out.deletion_scheduled);
  if (json.contains("verified")) fromJsonValue(json["verified"], out.verified);
}
inline bool operator==(const ::tokuly::admin::v1::UserStats& a, const ::tokuly::admin::v1::UserStats& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::UserStats& a, const ::tokuly::admin::v1::UserStats& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::WarnUserRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::WarnUserRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::admin::v1::WarnUserRequest& a, const ::tokuly::admin::v1::WarnUserRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::WarnUserRequest& a, const ::tokuly::admin::v1::WarnUserRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::admin::v1::WarnUserResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.action) obj["action"] = toJsonValue(*value.action);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::admin::v1::WarnUserResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("action")) fromJsonValue(json["action"], out.action);
}
inline bool operator==(const ::tokuly::admin::v1::WarnUserResponse& a, const ::tokuly::admin::v1::WarnUserResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::admin::v1::WarnUserResponse& a, const ::tokuly::admin::v1::WarnUserResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace admin
}  // namespace tokuly

