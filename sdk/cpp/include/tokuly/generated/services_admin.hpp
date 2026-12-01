// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/admin/v1/admin.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_admin.hpp"

namespace tokuly {
namespace admin {
namespace v1 {
// tokuly.admin.v1.AnnouncementService — 9 RPCs.
class AnnouncementServiceClient {
 public:
  explicit AnnouncementServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.admin.v1.AnnouncementService"; }

  ::tokuly::admin::v1::ListAnnouncementsResponse listAnnouncements(const ::tokuly::admin::v1::ListAnnouncementsRequest& request) {
    return client_.call<::tokuly::admin::v1::ListAnnouncementsRequest, ::tokuly::admin::v1::ListAnnouncementsResponse>("/tokuly.admin.v1.AnnouncementService/ListAnnouncements", request);
  }
  ::tokuly::admin::v1::GetAnnouncementResponse getAnnouncement(const ::tokuly::admin::v1::GetAnnouncementRequest& request) {
    return client_.call<::tokuly::admin::v1::GetAnnouncementRequest, ::tokuly::admin::v1::GetAnnouncementResponse>("/tokuly.admin.v1.AnnouncementService/GetAnnouncement", request);
  }
  ::tokuly::admin::v1::ListManagedAnnouncementsResponse listManagedAnnouncements(const ::tokuly::admin::v1::ListManagedAnnouncementsRequest& request) {
    return client_.call<::tokuly::admin::v1::ListManagedAnnouncementsRequest, ::tokuly::admin::v1::ListManagedAnnouncementsResponse>("/tokuly.admin.v1.AnnouncementService/ListManagedAnnouncements", request);
  }
  ::tokuly::admin::v1::GetManagedAnnouncementResponse getManagedAnnouncement(const ::tokuly::admin::v1::GetManagedAnnouncementRequest& request) {
    return client_.call<::tokuly::admin::v1::GetManagedAnnouncementRequest, ::tokuly::admin::v1::GetManagedAnnouncementResponse>("/tokuly.admin.v1.AnnouncementService/GetManagedAnnouncement", request);
  }
  ::tokuly::admin::v1::CreateAnnouncementResponse createAnnouncement(const ::tokuly::admin::v1::CreateAnnouncementRequest& request) {
    return client_.call<::tokuly::admin::v1::CreateAnnouncementRequest, ::tokuly::admin::v1::CreateAnnouncementResponse>("/tokuly.admin.v1.AnnouncementService/CreateAnnouncement", request);
  }
  ::tokuly::admin::v1::UpdateAnnouncementResponse updateAnnouncement(const ::tokuly::admin::v1::UpdateAnnouncementRequest& request) {
    return client_.call<::tokuly::admin::v1::UpdateAnnouncementRequest, ::tokuly::admin::v1::UpdateAnnouncementResponse>("/tokuly.admin.v1.AnnouncementService/UpdateAnnouncement", request);
  }
  ::tokuly::admin::v1::PublishAnnouncementResponse publishAnnouncement(const ::tokuly::admin::v1::PublishAnnouncementRequest& request) {
    return client_.call<::tokuly::admin::v1::PublishAnnouncementRequest, ::tokuly::admin::v1::PublishAnnouncementResponse>("/tokuly.admin.v1.AnnouncementService/PublishAnnouncement", request);
  }
  ::tokuly::admin::v1::UnpublishAnnouncementResponse unpublishAnnouncement(const ::tokuly::admin::v1::UnpublishAnnouncementRequest& request) {
    return client_.call<::tokuly::admin::v1::UnpublishAnnouncementRequest, ::tokuly::admin::v1::UnpublishAnnouncementResponse>("/tokuly.admin.v1.AnnouncementService/UnpublishAnnouncement", request);
  }
  ::tokuly::admin::v1::DeleteAnnouncementResponse deleteAnnouncement(const ::tokuly::admin::v1::DeleteAnnouncementRequest& request) {
    return client_.call<::tokuly::admin::v1::DeleteAnnouncementRequest, ::tokuly::admin::v1::DeleteAnnouncementResponse>("/tokuly.admin.v1.AnnouncementService/DeleteAnnouncement", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace admin
}  // namespace tokuly

namespace tokuly {
namespace admin {
namespace v1 {
// tokuly.admin.v1.FeatureFlagService — 5 RPCs.
class FeatureFlagServiceClient {
 public:
  explicit FeatureFlagServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.admin.v1.FeatureFlagService"; }

  ::tokuly::admin::v1::ListFlagsResponse listFlags(const ::tokuly::admin::v1::ListFlagsRequest& request) {
    return client_.call<::tokuly::admin::v1::ListFlagsRequest, ::tokuly::admin::v1::ListFlagsResponse>("/tokuly.admin.v1.FeatureFlagService/ListFlags", request);
  }
  ::tokuly::admin::v1::CreateFlagResponse createFlag(const ::tokuly::admin::v1::CreateFlagRequest& request) {
    return client_.call<::tokuly::admin::v1::CreateFlagRequest, ::tokuly::admin::v1::CreateFlagResponse>("/tokuly.admin.v1.FeatureFlagService/CreateFlag", request);
  }
  ::tokuly::admin::v1::UpdateFlagResponse updateFlag(const ::tokuly::admin::v1::UpdateFlagRequest& request) {
    return client_.call<::tokuly::admin::v1::UpdateFlagRequest, ::tokuly::admin::v1::UpdateFlagResponse>("/tokuly.admin.v1.FeatureFlagService/UpdateFlag", request);
  }
  ::tokuly::admin::v1::DeleteFlagResponse deleteFlag(const ::tokuly::admin::v1::DeleteFlagRequest& request) {
    return client_.call<::tokuly::admin::v1::DeleteFlagRequest, ::tokuly::admin::v1::DeleteFlagResponse>("/tokuly.admin.v1.FeatureFlagService/DeleteFlag", request);
  }
  ::tokuly::admin::v1::EvaluateFlagsResponse evaluateFlags(const ::tokuly::admin::v1::EvaluateFlagsRequest& request) {
    return client_.call<::tokuly::admin::v1::EvaluateFlagsRequest, ::tokuly::admin::v1::EvaluateFlagsResponse>("/tokuly.admin.v1.FeatureFlagService/EvaluateFlags", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace admin
}  // namespace tokuly

namespace tokuly {
namespace admin {
namespace v1 {
// tokuly.admin.v1.ModerationService — 10 RPCs.
class ModerationServiceClient {
 public:
  explicit ModerationServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.admin.v1.ModerationService"; }

  ::tokuly::admin::v1::ListCasesResponse listCases(const ::tokuly::admin::v1::ListCasesRequest& request) {
    return client_.call<::tokuly::admin::v1::ListCasesRequest, ::tokuly::admin::v1::ListCasesResponse>("/tokuly.admin.v1.ModerationService/ListCases", request);
  }
  ::tokuly::admin::v1::GetCaseResponse getCase(const ::tokuly::admin::v1::GetCaseRequest& request) {
    return client_.call<::tokuly::admin::v1::GetCaseRequest, ::tokuly::admin::v1::GetCaseResponse>("/tokuly.admin.v1.ModerationService/GetCase", request);
  }
  ::tokuly::admin::v1::GetReportedProfileResponse getReportedProfile(const ::tokuly::admin::v1::GetReportedProfileRequest& request) {
    return client_.call<::tokuly::admin::v1::GetReportedProfileRequest, ::tokuly::admin::v1::GetReportedProfileResponse>("/tokuly.admin.v1.ModerationService/GetReportedProfile", request);
  }
  ::tokuly::admin::v1::ListCaseReportsResponse listCaseReports(const ::tokuly::admin::v1::ListCaseReportsRequest& request) {
    return client_.call<::tokuly::admin::v1::ListCaseReportsRequest, ::tokuly::admin::v1::ListCaseReportsResponse>("/tokuly.admin.v1.ModerationService/ListCaseReports", request);
  }
  ::tokuly::admin::v1::AssignCaseResponse assignCase(const ::tokuly::admin::v1::AssignCaseRequest& request) {
    return client_.call<::tokuly::admin::v1::AssignCaseRequest, ::tokuly::admin::v1::AssignCaseResponse>("/tokuly.admin.v1.ModerationService/AssignCase", request);
  }
  ::tokuly::admin::v1::AddCaseNoteResponse addCaseNote(const ::tokuly::admin::v1::AddCaseNoteRequest& request) {
    return client_.call<::tokuly::admin::v1::AddCaseNoteRequest, ::tokuly::admin::v1::AddCaseNoteResponse>("/tokuly.admin.v1.ModerationService/AddCaseNote", request);
  }
  ::tokuly::admin::v1::ResolveCaseResponse resolveCase(const ::tokuly::admin::v1::ResolveCaseRequest& request) {
    return client_.call<::tokuly::admin::v1::ResolveCaseRequest, ::tokuly::admin::v1::ResolveCaseResponse>("/tokuly.admin.v1.ModerationService/ResolveCase", request);
  }
  ::tokuly::admin::v1::ReopenCaseResponse reopenCase(const ::tokuly::admin::v1::ReopenCaseRequest& request) {
    return client_.call<::tokuly::admin::v1::ReopenCaseRequest, ::tokuly::admin::v1::ReopenCaseResponse>("/tokuly.admin.v1.ModerationService/ReopenCase", request);
  }
  ::tokuly::admin::v1::TakedownContentResponse takedownContent(const ::tokuly::admin::v1::TakedownContentRequest& request) {
    return client_.call<::tokuly::admin::v1::TakedownContentRequest, ::tokuly::admin::v1::TakedownContentResponse>("/tokuly.admin.v1.ModerationService/TakedownContent", request);
  }
  ::tokuly::admin::v1::ListModerationActionsResponse listModerationActions(const ::tokuly::admin::v1::ListModerationActionsRequest& request) {
    return client_.call<::tokuly::admin::v1::ListModerationActionsRequest, ::tokuly::admin::v1::ListModerationActionsResponse>("/tokuly.admin.v1.ModerationService/ListModerationActions", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace admin
}  // namespace tokuly

namespace tokuly {
namespace admin {
namespace v1 {
// tokuly.admin.v1.ServerSettingsService — 4 RPCs.
class ServerSettingsServiceClient {
 public:
  explicit ServerSettingsServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.admin.v1.ServerSettingsService"; }

  ::tokuly::admin::v1::ListServerSettingsResponse listServerSettings(const ::tokuly::admin::v1::ListServerSettingsRequest& request) {
    return client_.call<::tokuly::admin::v1::ListServerSettingsRequest, ::tokuly::admin::v1::ListServerSettingsResponse>("/tokuly.admin.v1.ServerSettingsService/ListServerSettings", request);
  }
  ::tokuly::admin::v1::UpdateServerSettingResponse updateServerSetting(const ::tokuly::admin::v1::UpdateServerSettingRequest& request) {
    return client_.call<::tokuly::admin::v1::UpdateServerSettingRequest, ::tokuly::admin::v1::UpdateServerSettingResponse>("/tokuly.admin.v1.ServerSettingsService/UpdateServerSetting", request);
  }
  ::tokuly::admin::v1::ExportServerSettingsResponse exportServerSettings(const ::tokuly::admin::v1::ExportServerSettingsRequest& request) {
    return client_.call<::tokuly::admin::v1::ExportServerSettingsRequest, ::tokuly::admin::v1::ExportServerSettingsResponse>("/tokuly.admin.v1.ServerSettingsService/ExportServerSettings", request);
  }
  ::tokuly::admin::v1::ListServerSettingChangesResponse listServerSettingChanges(const ::tokuly::admin::v1::ListServerSettingChangesRequest& request) {
    return client_.call<::tokuly::admin::v1::ListServerSettingChangesRequest, ::tokuly::admin::v1::ListServerSettingChangesResponse>("/tokuly.admin.v1.ServerSettingsService/ListServerSettingChanges", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace admin
}  // namespace tokuly

namespace tokuly {
namespace admin {
namespace v1 {
// tokuly.admin.v1.SystemService — 4 RPCs.
class SystemServiceClient {
 public:
  explicit SystemServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.admin.v1.SystemService"; }

  ::tokuly::admin::v1::GetServerStatsResponse getServerStats(const ::tokuly::admin::v1::GetServerStatsRequest& request) {
    return client_.call<::tokuly::admin::v1::GetServerStatsRequest, ::tokuly::admin::v1::GetServerStatsResponse>("/tokuly.admin.v1.SystemService/GetServerStats", request);
  }
  ::tokuly::admin::v1::ListAuditLogResponse listAuditLog(const ::tokuly::admin::v1::ListAuditLogRequest& request) {
    return client_.call<::tokuly::admin::v1::ListAuditLogRequest, ::tokuly::admin::v1::ListAuditLogResponse>("/tokuly.admin.v1.SystemService/ListAuditLog", request);
  }
  ::tokuly::admin::v1::ListDeadLettersResponse listDeadLetters(const ::tokuly::admin::v1::ListDeadLettersRequest& request) {
    return client_.call<::tokuly::admin::v1::ListDeadLettersRequest, ::tokuly::admin::v1::ListDeadLettersResponse>("/tokuly.admin.v1.SystemService/ListDeadLetters", request);
  }
  ::tokuly::admin::v1::RedriveDeadLettersResponse redriveDeadLetters(const ::tokuly::admin::v1::RedriveDeadLettersRequest& request) {
    return client_.call<::tokuly::admin::v1::RedriveDeadLettersRequest, ::tokuly::admin::v1::RedriveDeadLettersResponse>("/tokuly.admin.v1.SystemService/RedriveDeadLetters", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace admin
}  // namespace tokuly

namespace tokuly {
namespace admin {
namespace v1 {
// tokuly.admin.v1.UserAdminService — 8 RPCs.
class UserAdminServiceClient {
 public:
  explicit UserAdminServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.admin.v1.UserAdminService"; }

  ::tokuly::admin::v1::SearchUsersResponse searchUsers(const ::tokuly::admin::v1::SearchUsersRequest& request) {
    return client_.call<::tokuly::admin::v1::SearchUsersRequest, ::tokuly::admin::v1::SearchUsersResponse>("/tokuly.admin.v1.UserAdminService/SearchUsers", request);
  }
  ::tokuly::admin::v1::GetUserResponse getUser(const ::tokuly::admin::v1::GetUserRequest& request) {
    return client_.call<::tokuly::admin::v1::GetUserRequest, ::tokuly::admin::v1::GetUserResponse>("/tokuly.admin.v1.UserAdminService/GetUser", request);
  }
  ::tokuly::admin::v1::WarnUserResponse warnUser(const ::tokuly::admin::v1::WarnUserRequest& request) {
    return client_.call<::tokuly::admin::v1::WarnUserRequest, ::tokuly::admin::v1::WarnUserResponse>("/tokuly.admin.v1.UserAdminService/WarnUser", request);
  }
  ::tokuly::admin::v1::SuspendUserResponse suspendUser(const ::tokuly::admin::v1::SuspendUserRequest& request) {
    return client_.call<::tokuly::admin::v1::SuspendUserRequest, ::tokuly::admin::v1::SuspendUserResponse>("/tokuly.admin.v1.UserAdminService/SuspendUser", request);
  }
  ::tokuly::admin::v1::UnsuspendUserResponse unsuspendUser(const ::tokuly::admin::v1::UnsuspendUserRequest& request) {
    return client_.call<::tokuly::admin::v1::UnsuspendUserRequest, ::tokuly::admin::v1::UnsuspendUserResponse>("/tokuly.admin.v1.UserAdminService/UnsuspendUser", request);
  }
  ::tokuly::admin::v1::SetUserVerifiedResponse setUserVerified(const ::tokuly::admin::v1::SetUserVerifiedRequest& request) {
    return client_.call<::tokuly::admin::v1::SetUserVerifiedRequest, ::tokuly::admin::v1::SetUserVerifiedResponse>("/tokuly.admin.v1.UserAdminService/SetUserVerified", request);
  }
  ::tokuly::admin::v1::SetUserRolesResponse setUserRoles(const ::tokuly::admin::v1::SetUserRolesRequest& request) {
    return client_.call<::tokuly::admin::v1::SetUserRolesRequest, ::tokuly::admin::v1::SetUserRolesResponse>("/tokuly.admin.v1.UserAdminService/SetUserRoles", request);
  }
  ::tokuly::admin::v1::RevokeUserSessionsResponse revokeUserSessions(const ::tokuly::admin::v1::RevokeUserSessionsRequest& request) {
    return client_.call<::tokuly::admin::v1::RevokeUserSessionsRequest, ::tokuly::admin::v1::RevokeUserSessionsResponse>("/tokuly.admin.v1.UserAdminService/RevokeUserSessions", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace admin
}  // namespace tokuly

