// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/dev/v1/dev.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_dev.hpp"

namespace tokuly {
namespace dev {
namespace v1 {
// tokuly.dev.v1.AppService — 7 RPCs.
class AppServiceClient {
 public:
  explicit AppServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.dev.v1.AppService"; }

  ::tokuly::dev::v1::CreateAppResponse createApp(const ::tokuly::dev::v1::CreateAppRequest& request) {
    return client_.call<::tokuly::dev::v1::CreateAppRequest, ::tokuly::dev::v1::CreateAppResponse>("/tokuly.dev.v1.AppService/CreateApp", request);
  }
  ::tokuly::dev::v1::UpdateAppResponse updateApp(const ::tokuly::dev::v1::UpdateAppRequest& request) {
    return client_.call<::tokuly::dev::v1::UpdateAppRequest, ::tokuly::dev::v1::UpdateAppResponse>("/tokuly.dev.v1.AppService/UpdateApp", request);
  }
  ::tokuly::dev::v1::GetAppResponse getApp(const ::tokuly::dev::v1::GetAppRequest& request) {
    return client_.call<::tokuly::dev::v1::GetAppRequest, ::tokuly::dev::v1::GetAppResponse>("/tokuly.dev.v1.AppService/GetApp", request);
  }
  ::tokuly::dev::v1::ListAppsResponse listApps(const ::tokuly::dev::v1::ListAppsRequest& request) {
    return client_.call<::tokuly::dev::v1::ListAppsRequest, ::tokuly::dev::v1::ListAppsResponse>("/tokuly.dev.v1.AppService/ListApps", request);
  }
  ::tokuly::dev::v1::DeleteAppResponse deleteApp(const ::tokuly::dev::v1::DeleteAppRequest& request) {
    return client_.call<::tokuly::dev::v1::DeleteAppRequest, ::tokuly::dev::v1::DeleteAppResponse>("/tokuly.dev.v1.AppService/DeleteApp", request);
  }
  ::tokuly::dev::v1::RotateClientSecretResponse rotateClientSecret(const ::tokuly::dev::v1::RotateClientSecretRequest& request) {
    return client_.call<::tokuly::dev::v1::RotateClientSecretRequest, ::tokuly::dev::v1::RotateClientSecretResponse>("/tokuly.dev.v1.AppService/RotateClientSecret", request);
  }
  ::tokuly::dev::v1::ListAppUsersResponse listAppUsers(const ::tokuly::dev::v1::ListAppUsersRequest& request) {
    return client_.call<::tokuly::dev::v1::ListAppUsersRequest, ::tokuly::dev::v1::ListAppUsersResponse>("/tokuly.dev.v1.AppService/ListAppUsers", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace dev
}  // namespace tokuly

namespace tokuly {
namespace dev {
namespace v1 {
// tokuly.dev.v1.AuthorizationService — 9 RPCs.
class AuthorizationServiceClient {
 public:
  explicit AuthorizationServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.dev.v1.AuthorizationService"; }

  ::tokuly::dev::v1::GetPublicAppResponse getPublicApp(const ::tokuly::dev::v1::GetPublicAppRequest& request) {
    return client_.call<::tokuly::dev::v1::GetPublicAppRequest, ::tokuly::dev::v1::GetPublicAppResponse>("/tokuly.dev.v1.AuthorizationService/GetPublicApp", request);
  }
  ::tokuly::dev::v1::GetConsentResponse getConsent(const ::tokuly::dev::v1::GetConsentRequest& request) {
    return client_.call<::tokuly::dev::v1::GetConsentRequest, ::tokuly::dev::v1::GetConsentResponse>("/tokuly.dev.v1.AuthorizationService/GetConsent", request);
  }
  ::tokuly::dev::v1::ApproveAuthorizationResponse approveAuthorization(const ::tokuly::dev::v1::ApproveAuthorizationRequest& request) {
    return client_.call<::tokuly::dev::v1::ApproveAuthorizationRequest, ::tokuly::dev::v1::ApproveAuthorizationResponse>("/tokuly.dev.v1.AuthorizationService/ApproveAuthorization", request);
  }
  ::tokuly::dev::v1::DenyAuthorizationResponse denyAuthorization(const ::tokuly::dev::v1::DenyAuthorizationRequest& request) {
    return client_.call<::tokuly::dev::v1::DenyAuthorizationRequest, ::tokuly::dev::v1::DenyAuthorizationResponse>("/tokuly.dev.v1.AuthorizationService/DenyAuthorization", request);
  }
  ::tokuly::dev::v1::GetDeviceConsentResponse getDeviceConsent(const ::tokuly::dev::v1::GetDeviceConsentRequest& request) {
    return client_.call<::tokuly::dev::v1::GetDeviceConsentRequest, ::tokuly::dev::v1::GetDeviceConsentResponse>("/tokuly.dev.v1.AuthorizationService/GetDeviceConsent", request);
  }
  ::tokuly::dev::v1::ApproveDeviceResponse approveDevice(const ::tokuly::dev::v1::ApproveDeviceRequest& request) {
    return client_.call<::tokuly::dev::v1::ApproveDeviceRequest, ::tokuly::dev::v1::ApproveDeviceResponse>("/tokuly.dev.v1.AuthorizationService/ApproveDevice", request);
  }
  ::tokuly::dev::v1::DenyDeviceResponse denyDevice(const ::tokuly::dev::v1::DenyDeviceRequest& request) {
    return client_.call<::tokuly::dev::v1::DenyDeviceRequest, ::tokuly::dev::v1::DenyDeviceResponse>("/tokuly.dev.v1.AuthorizationService/DenyDevice", request);
  }
  ::tokuly::dev::v1::ListAuthorizedAppsResponse listAuthorizedApps(const ::tokuly::dev::v1::ListAuthorizedAppsRequest& request) {
    return client_.call<::tokuly::dev::v1::ListAuthorizedAppsRequest, ::tokuly::dev::v1::ListAuthorizedAppsResponse>("/tokuly.dev.v1.AuthorizationService/ListAuthorizedApps", request);
  }
  ::tokuly::dev::v1::RevokeAuthorizedAppResponse revokeAuthorizedApp(const ::tokuly::dev::v1::RevokeAuthorizedAppRequest& request) {
    return client_.call<::tokuly::dev::v1::RevokeAuthorizedAppRequest, ::tokuly::dev::v1::RevokeAuthorizedAppResponse>("/tokuly.dev.v1.AuthorizationService/RevokeAuthorizedApp", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace dev
}  // namespace tokuly

namespace tokuly {
namespace dev {
namespace v1 {
// tokuly.dev.v1.BotService — 13 RPCs.
class BotServiceClient {
 public:
  explicit BotServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.dev.v1.BotService"; }

  ::tokuly::dev::v1::CreateBotResponse createBot(const ::tokuly::dev::v1::CreateBotRequest& request) {
    return client_.call<::tokuly::dev::v1::CreateBotRequest, ::tokuly::dev::v1::CreateBotResponse>("/tokuly.dev.v1.BotService/CreateBot", request);
  }
  ::tokuly::dev::v1::GetBotResponse getBot(const ::tokuly::dev::v1::GetBotRequest& request) {
    return client_.call<::tokuly::dev::v1::GetBotRequest, ::tokuly::dev::v1::GetBotResponse>("/tokuly.dev.v1.BotService/GetBot", request);
  }
  ::tokuly::dev::v1::ListBotsResponse listBots(const ::tokuly::dev::v1::ListBotsRequest& request) {
    return client_.call<::tokuly::dev::v1::ListBotsRequest, ::tokuly::dev::v1::ListBotsResponse>("/tokuly.dev.v1.BotService/ListBots", request);
  }
  ::tokuly::dev::v1::UpdateBotResponse updateBot(const ::tokuly::dev::v1::UpdateBotRequest& request) {
    return client_.call<::tokuly::dev::v1::UpdateBotRequest, ::tokuly::dev::v1::UpdateBotResponse>("/tokuly.dev.v1.BotService/UpdateBot", request);
  }
  ::tokuly::dev::v1::SetBotDisabledResponse setBotDisabled(const ::tokuly::dev::v1::SetBotDisabledRequest& request) {
    return client_.call<::tokuly::dev::v1::SetBotDisabledRequest, ::tokuly::dev::v1::SetBotDisabledResponse>("/tokuly.dev.v1.BotService/SetBotDisabled", request);
  }
  ::tokuly::dev::v1::DeleteBotResponse deleteBot(const ::tokuly::dev::v1::DeleteBotRequest& request) {
    return client_.call<::tokuly::dev::v1::DeleteBotRequest, ::tokuly::dev::v1::DeleteBotResponse>("/tokuly.dev.v1.BotService/DeleteBot", request);
  }
  ::tokuly::dev::v1::CreateBotTokenResponse createBotToken(const ::tokuly::dev::v1::CreateBotTokenRequest& request) {
    return client_.call<::tokuly::dev::v1::CreateBotTokenRequest, ::tokuly::dev::v1::CreateBotTokenResponse>("/tokuly.dev.v1.BotService/CreateBotToken", request);
  }
  ::tokuly::dev::v1::ListBotTokensResponse listBotTokens(const ::tokuly::dev::v1::ListBotTokensRequest& request) {
    return client_.call<::tokuly::dev::v1::ListBotTokensRequest, ::tokuly::dev::v1::ListBotTokensResponse>("/tokuly.dev.v1.BotService/ListBotTokens", request);
  }
  ::tokuly::dev::v1::RevokeBotTokenResponse revokeBotToken(const ::tokuly::dev::v1::RevokeBotTokenRequest& request) {
    return client_.call<::tokuly::dev::v1::RevokeBotTokenRequest, ::tokuly::dev::v1::RevokeBotTokenResponse>("/tokuly.dev.v1.BotService/RevokeBotToken", request);
  }
  ::tokuly::dev::v1::OfferBotTransferResponse offerBotTransfer(const ::tokuly::dev::v1::OfferBotTransferRequest& request) {
    return client_.call<::tokuly::dev::v1::OfferBotTransferRequest, ::tokuly::dev::v1::OfferBotTransferResponse>("/tokuly.dev.v1.BotService/OfferBotTransfer", request);
  }
  ::tokuly::dev::v1::ListBotTransfersResponse listBotTransfers(const ::tokuly::dev::v1::ListBotTransfersRequest& request) {
    return client_.call<::tokuly::dev::v1::ListBotTransfersRequest, ::tokuly::dev::v1::ListBotTransfersResponse>("/tokuly.dev.v1.BotService/ListBotTransfers", request);
  }
  ::tokuly::dev::v1::AcceptBotTransferResponse acceptBotTransfer(const ::tokuly::dev::v1::AcceptBotTransferRequest& request) {
    return client_.call<::tokuly::dev::v1::AcceptBotTransferRequest, ::tokuly::dev::v1::AcceptBotTransferResponse>("/tokuly.dev.v1.BotService/AcceptBotTransfer", request);
  }
  ::tokuly::dev::v1::CancelBotTransferResponse cancelBotTransfer(const ::tokuly::dev::v1::CancelBotTransferRequest& request) {
    return client_.call<::tokuly::dev::v1::CancelBotTransferRequest, ::tokuly::dev::v1::CancelBotTransferResponse>("/tokuly.dev.v1.BotService/CancelBotTransfer", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace dev
}  // namespace tokuly

namespace tokuly {
namespace dev {
namespace v1 {
// tokuly.dev.v1.MiniAppReviewService — 2 RPCs.
class MiniAppReviewServiceClient {
 public:
  explicit MiniAppReviewServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.dev.v1.MiniAppReviewService"; }

  ::tokuly::dev::v1::ListMiniAppReviewsResponse listMiniAppReviews(const ::tokuly::dev::v1::ListMiniAppReviewsRequest& request) {
    return client_.call<::tokuly::dev::v1::ListMiniAppReviewsRequest, ::tokuly::dev::v1::ListMiniAppReviewsResponse>("/tokuly.dev.v1.MiniAppReviewService/ListMiniAppReviews", request);
  }
  ::tokuly::dev::v1::ReviewMiniAppResponse reviewMiniApp(const ::tokuly::dev::v1::ReviewMiniAppRequest& request) {
    return client_.call<::tokuly::dev::v1::ReviewMiniAppRequest, ::tokuly::dev::v1::ReviewMiniAppResponse>("/tokuly.dev.v1.MiniAppReviewService/ReviewMiniApp", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace dev
}  // namespace tokuly

namespace tokuly {
namespace dev {
namespace v1 {
// tokuly.dev.v1.MiniAppService — 12 RPCs.
class MiniAppServiceClient {
 public:
  explicit MiniAppServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.dev.v1.MiniAppService"; }

  ::tokuly::dev::v1::ListMiniAppScopesResponse listMiniAppScopes(const ::tokuly::dev::v1::ListMiniAppScopesRequest& request) {
    return client_.call<::tokuly::dev::v1::ListMiniAppScopesRequest, ::tokuly::dev::v1::ListMiniAppScopesResponse>("/tokuly.dev.v1.MiniAppService/ListMiniAppScopes", request);
  }
  ::tokuly::dev::v1::GetMiniAppReviewResponse getMiniAppReview(const ::tokuly::dev::v1::GetMiniAppReviewRequest& request) {
    return client_.call<::tokuly::dev::v1::GetMiniAppReviewRequest, ::tokuly::dev::v1::GetMiniAppReviewResponse>("/tokuly.dev.v1.MiniAppService/GetMiniAppReview", request);
  }
  ::tokuly::dev::v1::SetMiniAppManifestResponse setMiniAppManifest(const ::tokuly::dev::v1::SetMiniAppManifestRequest& request) {
    return client_.call<::tokuly::dev::v1::SetMiniAppManifestRequest, ::tokuly::dev::v1::SetMiniAppManifestResponse>("/tokuly.dev.v1.MiniAppService/SetMiniAppManifest", request);
  }
  ::tokuly::dev::v1::SubmitMiniAppResponse submitMiniApp(const ::tokuly::dev::v1::SubmitMiniAppRequest& request) {
    return client_.call<::tokuly::dev::v1::SubmitMiniAppRequest, ::tokuly::dev::v1::SubmitMiniAppResponse>("/tokuly.dev.v1.MiniAppService/SubmitMiniApp", request);
  }
  ::tokuly::dev::v1::DeleteMiniAppResponse deleteMiniApp(const ::tokuly::dev::v1::DeleteMiniAppRequest& request) {
    return client_.call<::tokuly::dev::v1::DeleteMiniAppRequest, ::tokuly::dev::v1::DeleteMiniAppResponse>("/tokuly.dev.v1.MiniAppService/DeleteMiniApp", request);
  }
  ::tokuly::dev::v1::GetMiniAppResponse getMiniApp(const ::tokuly::dev::v1::GetMiniAppRequest& request) {
    return client_.call<::tokuly::dev::v1::GetMiniAppRequest, ::tokuly::dev::v1::GetMiniAppResponse>("/tokuly.dev.v1.MiniAppService/GetMiniApp", request);
  }
  ::tokuly::dev::v1::ListMiniAppsResponse listMiniApps(const ::tokuly::dev::v1::ListMiniAppsRequest& request) {
    return client_.call<::tokuly::dev::v1::ListMiniAppsRequest, ::tokuly::dev::v1::ListMiniAppsResponse>("/tokuly.dev.v1.MiniAppService/ListMiniApps", request);
  }
  ::tokuly::dev::v1::GrantMiniAppResponse grantMiniApp(const ::tokuly::dev::v1::GrantMiniAppRequest& request) {
    return client_.call<::tokuly::dev::v1::GrantMiniAppRequest, ::tokuly::dev::v1::GrantMiniAppResponse>("/tokuly.dev.v1.MiniAppService/GrantMiniApp", request);
  }
  ::tokuly::dev::v1::RevokeMiniAppGrantResponse revokeMiniAppGrant(const ::tokuly::dev::v1::RevokeMiniAppGrantRequest& request) {
    return client_.call<::tokuly::dev::v1::RevokeMiniAppGrantRequest, ::tokuly::dev::v1::RevokeMiniAppGrantResponse>("/tokuly.dev.v1.MiniAppService/RevokeMiniAppGrant", request);
  }
  ::tokuly::dev::v1::GetMiniAppPeopleResponse getMiniAppPeople(const ::tokuly::dev::v1::GetMiniAppPeopleRequest& request) {
    return client_.call<::tokuly::dev::v1::GetMiniAppPeopleRequest, ::tokuly::dev::v1::GetMiniAppPeopleResponse>("/tokuly.dev.v1.MiniAppService/GetMiniAppPeople", request);
  }
  ::tokuly::dev::v1::CheckMiniAppFriendsResponse checkMiniAppFriends(const ::tokuly::dev::v1::CheckMiniAppFriendsRequest& request) {
    return client_.call<::tokuly::dev::v1::CheckMiniAppFriendsRequest, ::tokuly::dev::v1::CheckMiniAppFriendsResponse>("/tokuly.dev.v1.MiniAppService/CheckMiniAppFriends", request);
  }
  ::tokuly::dev::v1::StartMiniAppSignInResponse startMiniAppSignIn(const ::tokuly::dev::v1::StartMiniAppSignInRequest& request) {
    return client_.call<::tokuly::dev::v1::StartMiniAppSignInRequest, ::tokuly::dev::v1::StartMiniAppSignInResponse>("/tokuly.dev.v1.MiniAppService/StartMiniAppSignIn", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace dev
}  // namespace tokuly

namespace tokuly {
namespace dev {
namespace v1 {
// tokuly.dev.v1.ReferenceService — 2 RPCs.
class ReferenceServiceClient {
 public:
  explicit ReferenceServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.dev.v1.ReferenceService"; }

  ::tokuly::dev::v1::ListServicesResponse listServices(const ::tokuly::dev::v1::ListServicesRequest& request) {
    return client_.call<::tokuly::dev::v1::ListServicesRequest, ::tokuly::dev::v1::ListServicesResponse>("/tokuly.dev.v1.ReferenceService/ListServices", request);
  }
  ::tokuly::dev::v1::GetMethodResponse getMethod(const ::tokuly::dev::v1::GetMethodRequest& request) {
    return client_.call<::tokuly::dev::v1::GetMethodRequest, ::tokuly::dev::v1::GetMethodResponse>("/tokuly.dev.v1.ReferenceService/GetMethod", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace dev
}  // namespace tokuly

namespace tokuly {
namespace dev {
namespace v1 {
// tokuly.dev.v1.TokenService — 5 RPCs.
class TokenServiceClient {
 public:
  explicit TokenServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.dev.v1.TokenService"; }

  ::tokuly::dev::v1::ListScopesResponse listScopes(const ::tokuly::dev::v1::ListScopesRequest& request) {
    return client_.call<::tokuly::dev::v1::ListScopesRequest, ::tokuly::dev::v1::ListScopesResponse>("/tokuly.dev.v1.TokenService/ListScopes", request);
  }
  ::tokuly::dev::v1::CreateTokenResponse createToken(const ::tokuly::dev::v1::CreateTokenRequest& request) {
    return client_.call<::tokuly::dev::v1::CreateTokenRequest, ::tokuly::dev::v1::CreateTokenResponse>("/tokuly.dev.v1.TokenService/CreateToken", request);
  }
  ::tokuly::dev::v1::ListTokensResponse listTokens(const ::tokuly::dev::v1::ListTokensRequest& request) {
    return client_.call<::tokuly::dev::v1::ListTokensRequest, ::tokuly::dev::v1::ListTokensResponse>("/tokuly.dev.v1.TokenService/ListTokens", request);
  }
  ::tokuly::dev::v1::RevokeTokenResponse revokeToken(const ::tokuly::dev::v1::RevokeTokenRequest& request) {
    return client_.call<::tokuly::dev::v1::RevokeTokenRequest, ::tokuly::dev::v1::RevokeTokenResponse>("/tokuly.dev.v1.TokenService/RevokeToken", request);
  }
  ::tokuly::dev::v1::GetCurrentTokenResponse getCurrentToken(const ::tokuly::dev::v1::GetCurrentTokenRequest& request) {
    return client_.call<::tokuly::dev::v1::GetCurrentTokenRequest, ::tokuly::dev::v1::GetCurrentTokenResponse>("/tokuly.dev.v1.TokenService/GetCurrentToken", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace dev
}  // namespace tokuly

namespace tokuly {
namespace dev {
namespace v1 {
// tokuly.dev.v1.UsageService — 1 RPCs.
class UsageServiceClient {
 public:
  explicit UsageServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.dev.v1.UsageService"; }

  ::tokuly::dev::v1::GetUsageResponse getUsage(const ::tokuly::dev::v1::GetUsageRequest& request) {
    return client_.call<::tokuly::dev::v1::GetUsageRequest, ::tokuly::dev::v1::GetUsageResponse>("/tokuly.dev.v1.UsageService/GetUsage", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace dev
}  // namespace tokuly

namespace tokuly {
namespace dev {
namespace v1 {
// tokuly.dev.v1.WebhookService — 11 RPCs.
class WebhookServiceClient {
 public:
  explicit WebhookServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.dev.v1.WebhookService"; }

  ::tokuly::dev::v1::ListEventTypesResponse listEventTypes(const ::tokuly::dev::v1::ListEventTypesRequest& request) {
    return client_.call<::tokuly::dev::v1::ListEventTypesRequest, ::tokuly::dev::v1::ListEventTypesResponse>("/tokuly.dev.v1.WebhookService/ListEventTypes", request);
  }
  ::tokuly::dev::v1::CreateWebhookResponse createWebhook(const ::tokuly::dev::v1::CreateWebhookRequest& request) {
    return client_.call<::tokuly::dev::v1::CreateWebhookRequest, ::tokuly::dev::v1::CreateWebhookResponse>("/tokuly.dev.v1.WebhookService/CreateWebhook", request);
  }
  ::tokuly::dev::v1::UpdateWebhookResponse updateWebhook(const ::tokuly::dev::v1::UpdateWebhookRequest& request) {
    return client_.call<::tokuly::dev::v1::UpdateWebhookRequest, ::tokuly::dev::v1::UpdateWebhookResponse>("/tokuly.dev.v1.WebhookService/UpdateWebhook", request);
  }
  ::tokuly::dev::v1::GetWebhookResponse getWebhook(const ::tokuly::dev::v1::GetWebhookRequest& request) {
    return client_.call<::tokuly::dev::v1::GetWebhookRequest, ::tokuly::dev::v1::GetWebhookResponse>("/tokuly.dev.v1.WebhookService/GetWebhook", request);
  }
  ::tokuly::dev::v1::ListWebhooksResponse listWebhooks(const ::tokuly::dev::v1::ListWebhooksRequest& request) {
    return client_.call<::tokuly::dev::v1::ListWebhooksRequest, ::tokuly::dev::v1::ListWebhooksResponse>("/tokuly.dev.v1.WebhookService/ListWebhooks", request);
  }
  ::tokuly::dev::v1::DeleteWebhookResponse deleteWebhook(const ::tokuly::dev::v1::DeleteWebhookRequest& request) {
    return client_.call<::tokuly::dev::v1::DeleteWebhookRequest, ::tokuly::dev::v1::DeleteWebhookResponse>("/tokuly.dev.v1.WebhookService/DeleteWebhook", request);
  }
  ::tokuly::dev::v1::RotateWebhookSecretResponse rotateWebhookSecret(const ::tokuly::dev::v1::RotateWebhookSecretRequest& request) {
    return client_.call<::tokuly::dev::v1::RotateWebhookSecretRequest, ::tokuly::dev::v1::RotateWebhookSecretResponse>("/tokuly.dev.v1.WebhookService/RotateWebhookSecret", request);
  }
  ::tokuly::dev::v1::PingWebhookResponse pingWebhook(const ::tokuly::dev::v1::PingWebhookRequest& request) {
    return client_.call<::tokuly::dev::v1::PingWebhookRequest, ::tokuly::dev::v1::PingWebhookResponse>("/tokuly.dev.v1.WebhookService/PingWebhook", request);
  }
  ::tokuly::dev::v1::ListDeliveriesResponse listDeliveries(const ::tokuly::dev::v1::ListDeliveriesRequest& request) {
    return client_.call<::tokuly::dev::v1::ListDeliveriesRequest, ::tokuly::dev::v1::ListDeliveriesResponse>("/tokuly.dev.v1.WebhookService/ListDeliveries", request);
  }
  ::tokuly::dev::v1::GetDeliveryResponse getDelivery(const ::tokuly::dev::v1::GetDeliveryRequest& request) {
    return client_.call<::tokuly::dev::v1::GetDeliveryRequest, ::tokuly::dev::v1::GetDeliveryResponse>("/tokuly.dev.v1.WebhookService/GetDelivery", request);
  }
  ::tokuly::dev::v1::ReplayDeliveryResponse replayDelivery(const ::tokuly::dev::v1::ReplayDeliveryRequest& request) {
    return client_.call<::tokuly::dev::v1::ReplayDeliveryRequest, ::tokuly::dev::v1::ReplayDeliveryResponse>("/tokuly.dev.v1.WebhookService/ReplayDelivery", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace dev
}  // namespace tokuly

