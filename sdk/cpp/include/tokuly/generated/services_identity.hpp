// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/identity/v1/identity.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_identity.hpp"

namespace tokuly {
namespace identity {
namespace v1 {
// tokuly.identity.v1.AccountService — 26 RPCs.
class AccountServiceClient {
 public:
  explicit AccountServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.identity.v1.AccountService"; }

  ::tokuly::identity::v1::GetMeResponse getMe(const ::tokuly::identity::v1::GetMeRequest& request) {
    return client_.call<::tokuly::identity::v1::GetMeRequest, ::tokuly::identity::v1::GetMeResponse>("/tokuly.identity.v1.AccountService/GetMe", request);
  }
  ::tokuly::identity::v1::UpdateProfileResponse updateProfile(const ::tokuly::identity::v1::UpdateProfileRequest& request) {
    return client_.call<::tokuly::identity::v1::UpdateProfileRequest, ::tokuly::identity::v1::UpdateProfileResponse>("/tokuly.identity.v1.AccountService/UpdateProfile", request);
  }
  ::tokuly::identity::v1::SetStatusResponse setStatus(const ::tokuly::identity::v1::SetStatusRequest& request) {
    return client_.call<::tokuly::identity::v1::SetStatusRequest, ::tokuly::identity::v1::SetStatusResponse>("/tokuly.identity.v1.AccountService/SetStatus", request);
  }
  ::tokuly::identity::v1::GetSettingsResponse getSettings(const ::tokuly::identity::v1::GetSettingsRequest& request) {
    return client_.call<::tokuly::identity::v1::GetSettingsRequest, ::tokuly::identity::v1::GetSettingsResponse>("/tokuly.identity.v1.AccountService/GetSettings", request);
  }
  ::tokuly::identity::v1::UpdateSettingsResponse updateSettings(const ::tokuly::identity::v1::UpdateSettingsRequest& request) {
    return client_.call<::tokuly::identity::v1::UpdateSettingsRequest, ::tokuly::identity::v1::UpdateSettingsResponse>("/tokuly.identity.v1.AccountService/UpdateSettings", request);
  }
  ::tokuly::identity::v1::SetBirthdateResponse setBirthdate(const ::tokuly::identity::v1::SetBirthdateRequest& request) {
    return client_.call<::tokuly::identity::v1::SetBirthdateRequest, ::tokuly::identity::v1::SetBirthdateResponse>("/tokuly.identity.v1.AccountService/SetBirthdate", request);
  }
  ::tokuly::identity::v1::ChangePasswordResponse changePassword(const ::tokuly::identity::v1::ChangePasswordRequest& request) {
    return client_.call<::tokuly::identity::v1::ChangePasswordRequest, ::tokuly::identity::v1::ChangePasswordResponse>("/tokuly.identity.v1.AccountService/ChangePassword", request);
  }
  ::tokuly::identity::v1::ChangeEmailResponse changeEmail(const ::tokuly::identity::v1::ChangeEmailRequest& request) {
    return client_.call<::tokuly::identity::v1::ChangeEmailRequest, ::tokuly::identity::v1::ChangeEmailResponse>("/tokuly.identity.v1.AccountService/ChangeEmail", request);
  }
  ::tokuly::identity::v1::ListSessionsResponse listSessions(const ::tokuly::identity::v1::ListSessionsRequest& request) {
    return client_.call<::tokuly::identity::v1::ListSessionsRequest, ::tokuly::identity::v1::ListSessionsResponse>("/tokuly.identity.v1.AccountService/ListSessions", request);
  }
  ::tokuly::identity::v1::RevokeSessionResponse revokeSession(const ::tokuly::identity::v1::RevokeSessionRequest& request) {
    return client_.call<::tokuly::identity::v1::RevokeSessionRequest, ::tokuly::identity::v1::RevokeSessionResponse>("/tokuly.identity.v1.AccountService/RevokeSession", request);
  }
  ::tokuly::identity::v1::ListPasskeysResponse listPasskeys(const ::tokuly::identity::v1::ListPasskeysRequest& request) {
    return client_.call<::tokuly::identity::v1::ListPasskeysRequest, ::tokuly::identity::v1::ListPasskeysResponse>("/tokuly.identity.v1.AccountService/ListPasskeys", request);
  }
  ::tokuly::identity::v1::DeletePasskeyResponse deletePasskey(const ::tokuly::identity::v1::DeletePasskeyRequest& request) {
    return client_.call<::tokuly::identity::v1::DeletePasskeyRequest, ::tokuly::identity::v1::DeletePasskeyResponse>("/tokuly.identity.v1.AccountService/DeletePasskey", request);
  }
  ::tokuly::identity::v1::BeginTotpSetupResponse beginTotpSetup(const ::tokuly::identity::v1::BeginTotpSetupRequest& request) {
    return client_.call<::tokuly::identity::v1::BeginTotpSetupRequest, ::tokuly::identity::v1::BeginTotpSetupResponse>("/tokuly.identity.v1.AccountService/BeginTotpSetup", request);
  }
  ::tokuly::identity::v1::EnableTotpResponse enableTotp(const ::tokuly::identity::v1::EnableTotpRequest& request) {
    return client_.call<::tokuly::identity::v1::EnableTotpRequest, ::tokuly::identity::v1::EnableTotpResponse>("/tokuly.identity.v1.AccountService/EnableTotp", request);
  }
  ::tokuly::identity::v1::DisableTotpResponse disableTotp(const ::tokuly::identity::v1::DisableTotpRequest& request) {
    return client_.call<::tokuly::identity::v1::DisableTotpRequest, ::tokuly::identity::v1::DisableTotpResponse>("/tokuly.identity.v1.AccountService/DisableTotp", request);
  }
  ::tokuly::identity::v1::ListSecurityEventsResponse listSecurityEvents(const ::tokuly::identity::v1::ListSecurityEventsRequest& request) {
    return client_.call<::tokuly::identity::v1::ListSecurityEventsRequest, ::tokuly::identity::v1::ListSecurityEventsResponse>("/tokuly.identity.v1.AccountService/ListSecurityEvents", request);
  }
  ::tokuly::identity::v1::RequestAccountDeletionResponse requestAccountDeletion(const ::tokuly::identity::v1::RequestAccountDeletionRequest& request) {
    return client_.call<::tokuly::identity::v1::RequestAccountDeletionRequest, ::tokuly::identity::v1::RequestAccountDeletionResponse>("/tokuly.identity.v1.AccountService/RequestAccountDeletion", request);
  }
  ::tokuly::identity::v1::CancelAccountDeletionResponse cancelAccountDeletion(const ::tokuly::identity::v1::CancelAccountDeletionRequest& request) {
    return client_.call<::tokuly::identity::v1::CancelAccountDeletionRequest, ::tokuly::identity::v1::CancelAccountDeletionResponse>("/tokuly.identity.v1.AccountService/CancelAccountDeletion", request);
  }
  ::tokuly::identity::v1::RequestDataExportResponse requestDataExport(const ::tokuly::identity::v1::RequestDataExportRequest& request) {
    return client_.call<::tokuly::identity::v1::RequestDataExportRequest, ::tokuly::identity::v1::RequestDataExportResponse>("/tokuly.identity.v1.AccountService/RequestDataExport", request);
  }
  ::tokuly::identity::v1::ListConnectionsResponse listConnections(const ::tokuly::identity::v1::ListConnectionsRequest& request) {
    return client_.call<::tokuly::identity::v1::ListConnectionsRequest, ::tokuly::identity::v1::ListConnectionsResponse>("/tokuly.identity.v1.AccountService/ListConnections", request);
  }
  ::tokuly::identity::v1::BeginConnectionResponse beginConnection(const ::tokuly::identity::v1::BeginConnectionRequest& request) {
    return client_.call<::tokuly::identity::v1::BeginConnectionRequest, ::tokuly::identity::v1::BeginConnectionResponse>("/tokuly.identity.v1.AccountService/BeginConnection", request);
  }
  ::tokuly::identity::v1::FinishConnectionResponse finishConnection(const ::tokuly::identity::v1::FinishConnectionRequest& request) {
    return client_.call<::tokuly::identity::v1::FinishConnectionRequest, ::tokuly::identity::v1::FinishConnectionResponse>("/tokuly.identity.v1.AccountService/FinishConnection", request);
  }
  ::tokuly::identity::v1::DeleteConnectionResponse deleteConnection(const ::tokuly::identity::v1::DeleteConnectionRequest& request) {
    return client_.call<::tokuly::identity::v1::DeleteConnectionRequest, ::tokuly::identity::v1::DeleteConnectionResponse>("/tokuly.identity.v1.AccountService/DeleteConnection", request);
  }
  ::tokuly::identity::v1::UpdateProfileExtrasResponse updateProfileExtras(const ::tokuly::identity::v1::UpdateProfileExtrasRequest& request) {
    return client_.call<::tokuly::identity::v1::UpdateProfileExtrasRequest, ::tokuly::identity::v1::UpdateProfileExtrasResponse>("/tokuly.identity.v1.AccountService/UpdateProfileExtras", request);
  }
  ::tokuly::identity::v1::PinSongResponse pinSong(const ::tokuly::identity::v1::PinSongRequest& request) {
    return client_.call<::tokuly::identity::v1::PinSongRequest, ::tokuly::identity::v1::PinSongResponse>("/tokuly.identity.v1.AccountService/PinSong", request);
  }
  ::tokuly::identity::v1::RecheckProfileLinksResponse recheckProfileLinks(const ::tokuly::identity::v1::RecheckProfileLinksRequest& request) {
    return client_.call<::tokuly::identity::v1::RecheckProfileLinksRequest, ::tokuly::identity::v1::RecheckProfileLinksResponse>("/tokuly.identity.v1.AccountService/RecheckProfileLinks", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace identity
}  // namespace tokuly

namespace tokuly {
namespace identity {
namespace v1 {
// tokuly.identity.v1.AuthService — 22 RPCs.
class AuthServiceClient {
 public:
  explicit AuthServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.identity.v1.AuthService"; }

  ::tokuly::identity::v1::AuthResponse signUp(const ::tokuly::identity::v1::SignUpRequest& request) {
    return client_.call<::tokuly::identity::v1::SignUpRequest, ::tokuly::identity::v1::AuthResponse>("/tokuly.identity.v1.AuthService/SignUp", request);
  }
  ::tokuly::identity::v1::AuthResponse signIn(const ::tokuly::identity::v1::SignInRequest& request) {
    return client_.call<::tokuly::identity::v1::SignInRequest, ::tokuly::identity::v1::AuthResponse>("/tokuly.identity.v1.AuthService/SignIn", request);
  }
  ::tokuly::identity::v1::AuthResponse refreshToken(const ::tokuly::identity::v1::RefreshTokenRequest& request) {
    return client_.call<::tokuly::identity::v1::RefreshTokenRequest, ::tokuly::identity::v1::AuthResponse>("/tokuly.identity.v1.AuthService/RefreshToken", request);
  }
  ::tokuly::identity::v1::SignOutResponse signOut(const ::tokuly::identity::v1::SignOutRequest& request) {
    return client_.call<::tokuly::identity::v1::SignOutRequest, ::tokuly::identity::v1::SignOutResponse>("/tokuly.identity.v1.AuthService/SignOut", request);
  }
  ::tokuly::identity::v1::CheckHandleResponse checkHandle(const ::tokuly::identity::v1::CheckHandleRequest& request) {
    return client_.call<::tokuly::identity::v1::CheckHandleRequest, ::tokuly::identity::v1::CheckHandleResponse>("/tokuly.identity.v1.AuthService/CheckHandle", request);
  }
  ::tokuly::identity::v1::GetAuthCapabilitiesResponse getAuthCapabilities(const ::tokuly::identity::v1::GetAuthCapabilitiesRequest& request) {
    return client_.call<::tokuly::identity::v1::GetAuthCapabilitiesRequest, ::tokuly::identity::v1::GetAuthCapabilitiesResponse>("/tokuly.identity.v1.AuthService/GetAuthCapabilities", request);
  }
  ::tokuly::identity::v1::BeginPasskeyRegistrationResponse beginPasskeyRegistration(const ::tokuly::identity::v1::BeginPasskeyRegistrationRequest& request) {
    return client_.call<::tokuly::identity::v1::BeginPasskeyRegistrationRequest, ::tokuly::identity::v1::BeginPasskeyRegistrationResponse>("/tokuly.identity.v1.AuthService/BeginPasskeyRegistration", request);
  }
  ::tokuly::identity::v1::FinishPasskeyRegistrationResponse finishPasskeyRegistration(const ::tokuly::identity::v1::FinishPasskeyRegistrationRequest& request) {
    return client_.call<::tokuly::identity::v1::FinishPasskeyRegistrationRequest, ::tokuly::identity::v1::FinishPasskeyRegistrationResponse>("/tokuly.identity.v1.AuthService/FinishPasskeyRegistration", request);
  }
  ::tokuly::identity::v1::BeginPasskeySignInResponse beginPasskeySignIn(const ::tokuly::identity::v1::BeginPasskeySignInRequest& request) {
    return client_.call<::tokuly::identity::v1::BeginPasskeySignInRequest, ::tokuly::identity::v1::BeginPasskeySignInResponse>("/tokuly.identity.v1.AuthService/BeginPasskeySignIn", request);
  }
  ::tokuly::identity::v1::AuthResponse finishPasskeySignIn(const ::tokuly::identity::v1::FinishPasskeySignInRequest& request) {
    return client_.call<::tokuly::identity::v1::FinishPasskeySignInRequest, ::tokuly::identity::v1::AuthResponse>("/tokuly.identity.v1.AuthService/FinishPasskeySignIn", request);
  }
  ::tokuly::identity::v1::RequestEmailVerificationResponse requestEmailVerification(const ::tokuly::identity::v1::RequestEmailVerificationRequest& request) {
    return client_.call<::tokuly::identity::v1::RequestEmailVerificationRequest, ::tokuly::identity::v1::RequestEmailVerificationResponse>("/tokuly.identity.v1.AuthService/RequestEmailVerification", request);
  }
  ::tokuly::identity::v1::VerifyEmailResponse verifyEmail(const ::tokuly::identity::v1::VerifyEmailRequest& request) {
    return client_.call<::tokuly::identity::v1::VerifyEmailRequest, ::tokuly::identity::v1::VerifyEmailResponse>("/tokuly.identity.v1.AuthService/VerifyEmail", request);
  }
  ::tokuly::identity::v1::RequestPasswordResetResponse requestPasswordReset(const ::tokuly::identity::v1::RequestPasswordResetRequest& request) {
    return client_.call<::tokuly::identity::v1::RequestPasswordResetRequest, ::tokuly::identity::v1::RequestPasswordResetResponse>("/tokuly.identity.v1.AuthService/RequestPasswordReset", request);
  }
  ::tokuly::identity::v1::ResetPasswordResponse resetPassword(const ::tokuly::identity::v1::ResetPasswordRequest& request) {
    return client_.call<::tokuly::identity::v1::ResetPasswordRequest, ::tokuly::identity::v1::ResetPasswordResponse>("/tokuly.identity.v1.AuthService/ResetPassword", request);
  }
  ::tokuly::identity::v1::StartDeviceLoginResponse startDeviceLogin(const ::tokuly::identity::v1::StartDeviceLoginRequest& request) {
    return client_.call<::tokuly::identity::v1::StartDeviceLoginRequest, ::tokuly::identity::v1::StartDeviceLoginResponse>("/tokuly.identity.v1.AuthService/StartDeviceLogin", request);
  }
  ::tokuly::identity::v1::PollDeviceLoginResponse pollDeviceLogin(const ::tokuly::identity::v1::PollDeviceLoginRequest& request) {
    return client_.call<::tokuly::identity::v1::PollDeviceLoginRequest, ::tokuly::identity::v1::PollDeviceLoginResponse>("/tokuly.identity.v1.AuthService/PollDeviceLogin", request);
  }
  ::tokuly::identity::v1::GetDeviceLoginResponse getDeviceLogin(const ::tokuly::identity::v1::GetDeviceLoginRequest& request) {
    return client_.call<::tokuly::identity::v1::GetDeviceLoginRequest, ::tokuly::identity::v1::GetDeviceLoginResponse>("/tokuly.identity.v1.AuthService/GetDeviceLogin", request);
  }
  ::tokuly::identity::v1::ApproveDeviceLoginResponse approveDeviceLogin(const ::tokuly::identity::v1::ApproveDeviceLoginRequest& request) {
    return client_.call<::tokuly::identity::v1::ApproveDeviceLoginRequest, ::tokuly::identity::v1::ApproveDeviceLoginResponse>("/tokuly.identity.v1.AuthService/ApproveDeviceLogin", request);
  }
  ::tokuly::identity::v1::ListDeviceAccountsResponse listDeviceAccounts(const ::tokuly::identity::v1::ListDeviceAccountsRequest& request) {
    return client_.call<::tokuly::identity::v1::ListDeviceAccountsRequest, ::tokuly::identity::v1::ListDeviceAccountsResponse>("/tokuly.identity.v1.AuthService/ListDeviceAccounts", request);
  }
  ::tokuly::identity::v1::AuthResponse switchAccount(const ::tokuly::identity::v1::SwitchAccountRequest& request) {
    return client_.call<::tokuly::identity::v1::SwitchAccountRequest, ::tokuly::identity::v1::AuthResponse>("/tokuly.identity.v1.AuthService/SwitchAccount", request);
  }
  ::tokuly::identity::v1::RemoveDeviceAccountResponse removeDeviceAccount(const ::tokuly::identity::v1::RemoveDeviceAccountRequest& request) {
    return client_.call<::tokuly::identity::v1::RemoveDeviceAccountRequest, ::tokuly::identity::v1::RemoveDeviceAccountResponse>("/tokuly.identity.v1.AuthService/RemoveDeviceAccount", request);
  }
  ::tokuly::identity::v1::CreateWebHandoffResponse createWebHandoff(const ::tokuly::identity::v1::CreateWebHandoffRequest& request) {
    return client_.call<::tokuly::identity::v1::CreateWebHandoffRequest, ::tokuly::identity::v1::CreateWebHandoffResponse>("/tokuly.identity.v1.AuthService/CreateWebHandoff", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace identity
}  // namespace tokuly

namespace tokuly {
namespace identity {
namespace v1 {
// tokuly.identity.v1.ProfileService — 7 RPCs.
class ProfileServiceClient {
 public:
  explicit ProfileServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.identity.v1.ProfileService"; }

  ::tokuly::identity::v1::GetProfileResponse getProfile(const ::tokuly::identity::v1::GetProfileRequest& request) {
    return client_.call<::tokuly::identity::v1::GetProfileRequest, ::tokuly::identity::v1::GetProfileResponse>("/tokuly.identity.v1.ProfileService/GetProfile", request);
  }
  ::tokuly::identity::v1::BatchGetUsersResponse batchGetUsers(const ::tokuly::identity::v1::BatchGetUsersRequest& request) {
    return client_.call<::tokuly::identity::v1::BatchGetUsersRequest, ::tokuly::identity::v1::BatchGetUsersResponse>("/tokuly.identity.v1.ProfileService/BatchGetUsers", request);
  }
  ::tokuly::identity::v1::SearchUsersResponse searchUsers(const ::tokuly::identity::v1::SearchUsersRequest& request) {
    return client_.call<::tokuly::identity::v1::SearchUsersRequest, ::tokuly::identity::v1::SearchUsersResponse>("/tokuly.identity.v1.ProfileService/SearchUsers", request);
  }
  ::tokuly::identity::v1::RecordProfileViewResponse recordProfileView(const ::tokuly::identity::v1::RecordProfileViewRequest& request) {
    return client_.call<::tokuly::identity::v1::RecordProfileViewRequest, ::tokuly::identity::v1::RecordProfileViewResponse>("/tokuly.identity.v1.ProfileService/RecordProfileView", request);
  }
  ::tokuly::identity::v1::GetProfileViewsResponse getProfileViews(const ::tokuly::identity::v1::GetProfileViewsRequest& request) {
    return client_.call<::tokuly::identity::v1::GetProfileViewsRequest, ::tokuly::identity::v1::GetProfileViewsResponse>("/tokuly.identity.v1.ProfileService/GetProfileViews", request);
  }
  ::tokuly::identity::v1::ListProfilePromptsResponse listProfilePrompts(const ::tokuly::identity::v1::ListProfilePromptsRequest& request) {
    return client_.call<::tokuly::identity::v1::ListProfilePromptsRequest, ::tokuly::identity::v1::ListProfilePromptsResponse>("/tokuly.identity.v1.ProfileService/ListProfilePrompts", request);
  }
  ::tokuly::identity::v1::SuggestProfileTagsResponse suggestProfileTags(const ::tokuly::identity::v1::SuggestProfileTagsRequest& request) {
    return client_.call<::tokuly::identity::v1::SuggestProfileTagsRequest, ::tokuly::identity::v1::SuggestProfileTagsResponse>("/tokuly.identity.v1.ProfileService/SuggestProfileTags", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace identity
}  // namespace tokuly

