// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/dev/v1/dev.proto), generator cpp-generate/1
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
namespace dev {
namespace v1 {
struct AcceptBotTransferRequest;
struct AcceptBotTransferResponse;
struct AccessToken;
struct ApiMethod;
struct ApiService;
struct App;
struct AppUser;
struct ApproveAuthorizationRequest;
struct ApproveAuthorizationResponse;
struct ApproveDeviceRequest;
struct ApproveDeviceResponse;
struct AuthorizationRequest;
struct AuthorizedApp;
struct Bot;
struct BotTransfer;
struct CancelBotTransferRequest;
struct CancelBotTransferResponse;
struct CheckMiniAppFriendsRequest;
struct CheckMiniAppFriendsResponse;
struct Consent;
struct CreateAppRequest;
struct CreateAppResponse;
struct CreateBotRequest;
struct CreateBotResponse;
struct CreateBotTokenRequest;
struct CreateBotTokenResponse;
struct CreateTokenRequest;
struct CreateTokenResponse;
struct CreateWebhookRequest;
struct CreateWebhookResponse;
struct DeleteAppRequest;
struct DeleteAppResponse;
struct DeleteBotRequest;
struct DeleteBotResponse;
struct DeleteMiniAppRequest;
struct DeleteMiniAppResponse;
struct DeleteWebhookRequest;
struct DeleteWebhookResponse;
struct Delivery;
struct DeliveryAttempt;
struct DenyAuthorizationRequest;
struct DenyAuthorizationResponse;
struct DenyDeviceRequest;
struct DenyDeviceResponse;
struct GetAppRequest;
struct GetAppResponse;
struct GetBotRequest;
struct GetBotResponse;
struct GetConsentRequest;
struct GetConsentResponse;
struct GetCurrentTokenRequest;
struct GetCurrentTokenResponse;
struct GetDeliveryRequest;
struct GetDeliveryResponse;
struct GetDeviceConsentRequest;
struct GetDeviceConsentResponse;
struct GetMethodRequest;
struct GetMethodResponse;
struct GetMiniAppPeopleRequest;
struct GetMiniAppPeopleResponse;
struct GetMiniAppRequest;
struct GetMiniAppResponse;
struct GetMiniAppReviewRequest;
struct GetMiniAppReviewResponse;
struct GetPublicAppRequest;
struct GetPublicAppResponse;
struct GetUsageRequest;
struct GetUsageResponse;
struct GetWebhookRequest;
struct GetWebhookResponse;
struct GrantMiniAppRequest;
struct GrantMiniAppResponse;
struct ListAppUsersRequest;
struct ListAppUsersResponse;
struct ListAppsRequest;
struct ListAppsResponse;
struct ListAuthorizedAppsRequest;
struct ListAuthorizedAppsResponse;
struct ListBotTokensRequest;
struct ListBotTokensResponse;
struct ListBotTransfersRequest;
struct ListBotTransfersResponse;
struct ListBotsRequest;
struct ListBotsResponse;
struct ListDeliveriesRequest;
struct ListDeliveriesResponse;
struct ListEventTypesRequest;
struct ListEventTypesResponse;
struct ListMiniAppReviewsRequest;
struct ListMiniAppReviewsResponse;
struct ListMiniAppScopesRequest;
struct ListMiniAppScopesResponse;
struct ListMiniAppsRequest;
struct ListMiniAppsResponse;
struct ListScopesRequest;
struct ListScopesResponse;
struct ListServicesRequest;
struct ListServicesResponse;
struct ListTokensRequest;
struct ListTokensResponse;
struct ListWebhooksRequest;
struct ListWebhooksResponse;
struct MiniApp;
struct MiniAppManifest;
struct MiniAppPerson;
struct MiniAppReview;
struct MiniAppScope;
struct OfferBotTransferRequest;
struct OfferBotTransferResponse;
struct PingWebhookRequest;
struct PingWebhookResponse;
struct PublicApp;
struct ReplayDeliveryRequest;
struct ReplayDeliveryResponse;
struct ReviewMiniAppRequest;
struct ReviewMiniAppResponse;
struct RevokeAuthorizedAppRequest;
struct RevokeAuthorizedAppResponse;
struct RevokeBotTokenRequest;
struct RevokeBotTokenResponse;
struct RevokeMiniAppGrantRequest;
struct RevokeMiniAppGrantResponse;
struct RevokeTokenRequest;
struct RevokeTokenResponse;
struct RotateClientSecretRequest;
struct RotateClientSecretResponse;
struct RotateWebhookSecretRequest;
struct RotateWebhookSecretResponse;
struct ScopeInfo;
struct SetBotDisabledRequest;
struct SetBotDisabledResponse;
struct SetMiniAppManifestRequest;
struct SetMiniAppManifestResponse;
struct StartMiniAppSignInRequest;
struct StartMiniAppSignInResponse;
struct SubmitMiniAppRequest;
struct SubmitMiniAppResponse;
struct UpdateAppRequest;
struct UpdateAppResponse;
struct UpdateBotRequest;
struct UpdateBotResponse;
struct UpdateWebhookRequest;
struct UpdateWebhookResponse;
struct UsageDay;
struct UsageMethod;
struct Webhook;
struct WebhookEventType;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class ApiAccess : int32_t {
  API_ACCESS_UNSPECIFIED = 0,
  API_ACCESS_SCOPE = 1,
  API_ACCESS_ANY_TOKEN = 2,
  API_ACCESS_SESSION_ONLY = 3,
};

enum class AppClientType : int32_t {
  APP_CLIENT_TYPE_UNSPECIFIED = 0,
  APP_CLIENT_TYPE_CONFIDENTIAL = 1,
  APP_CLIENT_TYPE_PUBLIC = 2,
};

enum class AppStatus : int32_t {
  APP_STATUS_UNSPECIFIED = 0,
  APP_STATUS_ACTIVE = 1,
  APP_STATUS_DISABLED = 2,
};

enum class CredentialKind : int32_t {
  CREDENTIAL_KIND_UNSPECIFIED = 0,
  CREDENTIAL_KIND_SESSION = 1,
  CREDENTIAL_KIND_PERSONAL_TOKEN = 2,
  CREDENTIAL_KIND_APP = 3,
  CREDENTIAL_KIND_BOT = 4,
};

enum class DeliveryStatus : int32_t {
  DELIVERY_STATUS_UNSPECIFIED = 0,
  DELIVERY_STATUS_PENDING = 1,
  DELIVERY_STATUS_SUCCEEDED = 2,
  DELIVERY_STATUS_RETRYING = 3,
  DELIVERY_STATUS_FAILED = 4,
};

enum class MiniAppReviewState : int32_t {
  MINI_APP_REVIEW_STATE_UNSPECIFIED = 0,
  MINI_APP_REVIEW_STATE_DRAFT = 1,
  MINI_APP_REVIEW_STATE_IN_REVIEW = 2,
  MINI_APP_REVIEW_STATE_APPROVED = 3,
  MINI_APP_REVIEW_STATE_REJECTED = 4,
};

enum class TokenExpiry : int32_t {
  TOKEN_EXPIRY_UNSPECIFIED = 0,
  TOKEN_EXPIRY_7_DAYS = 1,
  TOKEN_EXPIRY_30_DAYS = 2,
  TOKEN_EXPIRY_90_DAYS = 3,
  TOKEN_EXPIRY_1_YEAR = 4,
  TOKEN_EXPIRY_NEVER = 5,
};

enum class WebhookStatus : int32_t {
  WEBHOOK_STATUS_UNSPECIFIED = 0,
  WEBHOOK_STATUS_ACTIVE = 1,
  WEBHOOK_STATUS_PAUSED = 2,
  WEBHOOK_STATUS_DISABLED = 3,
};

struct AcceptBotTransferRequest {
  std::string transfer_id{};
};

struct AcceptBotTransferResponse {
  std::unique_ptr<::tokuly::dev::v1::Bot> bot;
};

struct AccessToken {
  std::string id{};
  std::string name{};
  std::vector<std::string> scopes;
  std::string hint{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp expires_at{};
  ::tokuly::Timestamp last_used_at{};
  std::string last_used_ip{};
  bool expired{};
};

struct ApiMethod {
  std::string name{};
  std::string service{};
  std::string path{};
  std::string description{};
  std::string request_type{};
  std::string response_type{};
  bool client_streaming{};
  bool server_streaming{};
  ::tokuly::dev::v1::ApiAccess access{};
  std::string scope{};
  std::string request_schema{};
  std::string response_schema{};
};

struct ApiService {
  std::string name{};
  std::string domain{};
  std::string description{};
  std::vector<std::unique_ptr<::tokuly::dev::v1::ApiMethod>> methods;
};

struct App {
  std::string id{};
  std::string name{};
  std::string description{};
  std::unique_ptr<::tokuly::common::v1::Image> icon;
  std::string homepage_url{};
  std::string privacy_policy_url{};
  std::vector<std::string> redirect_uris;
  std::vector<std::string> scopes;
  ::tokuly::dev::v1::AppClientType client_type{};
  std::string client_secret_hint{};
  ::tokuly::dev::v1::AppStatus status{};
  std::string disabled_reason{};
  int32_t user_count{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
  ::tokuly::Timestamp previous_secret_expires_at{};
  bool device_flow{};
};

struct AppUser {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::vector<std::string> scopes;
  ::tokuly::Timestamp authorized_at{};
  ::tokuly::Timestamp last_used_at{};
};

struct ApproveAuthorizationRequest {
  std::unique_ptr<::tokuly::dev::v1::AuthorizationRequest> request;
};

struct ApproveAuthorizationResponse {
  std::string redirect_url{};
};

struct ApproveDeviceRequest {
  std::string user_code{};
};

struct ApproveDeviceResponse {
};

struct AuthorizationRequest {
  std::string client_id{};
  std::string redirect_uri{};
  std::string response_type{};
  std::string scope{};
  std::string state{};
  std::string code_challenge{};
  std::string code_challenge_method{};
};

struct AuthorizedApp {
  std::unique_ptr<::tokuly::dev::v1::PublicApp> app;
  std::vector<std::unique_ptr<::tokuly::dev::v1::ScopeInfo>> scopes;
  ::tokuly::Timestamp authorized_at{};
  ::tokuly::Timestamp last_used_at{};
};

struct Bot {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string bio{};
  bool disabled{};
  ::tokuly::Timestamp created_at{};
  int32_t token_count{};
  ::tokuly::Timestamp last_used_at{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> owner;
  bool suspended{};
};

struct BotTransfer {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> bot;
  std::unique_ptr<::tokuly::common::v1::UserSummary> from;
  std::unique_ptr<::tokuly::common::v1::UserSummary> to;
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp expires_at{};
};

struct CancelBotTransferRequest {
  std::string transfer_id{};
};

struct CancelBotTransferResponse {
};

struct CheckMiniAppFriendsRequest {
  std::vector<std::string> user_ids;
};

struct CheckMiniAppFriendsResponse {
  std::vector<std::string> unshareable_user_ids;
};

struct Consent {
  std::unique_ptr<::tokuly::dev::v1::PublicApp> app;
  std::vector<std::unique_ptr<::tokuly::dev::v1::ScopeInfo>> scopes;
  bool already_granted{};
  std::string redirect_host{};
};

struct CreateAppRequest {
  std::string name{};
  std::string description{};
  std::string homepage_url{};
  std::string privacy_policy_url{};
  std::vector<std::string> redirect_uris;
  std::vector<std::string> scopes;
  ::tokuly::dev::v1::AppClientType client_type{};
  std::string icon_asset_id{};
  bool device_flow{};
};

struct CreateAppResponse {
  std::unique_ptr<::tokuly::dev::v1::App> app;
  std::string client_secret{};
};

struct CreateBotRequest {
  std::string handle{};
  std::string display_name{};
  std::string bio{};
};

struct CreateBotResponse {
  std::unique_ptr<::tokuly::dev::v1::Bot> bot;
};

struct CreateBotTokenRequest {
  std::string bot_id{};
  std::string name{};
  std::vector<std::string> scopes;
  ::tokuly::dev::v1::TokenExpiry expiry{};
};

struct CreateBotTokenResponse {
  std::unique_ptr<::tokuly::dev::v1::AccessToken> token;
  std::string secret{};
};

struct CreateTokenRequest {
  std::string name{};
  std::vector<std::string> scopes;
  ::tokuly::dev::v1::TokenExpiry expiry{};
};

struct CreateTokenResponse {
  std::unique_ptr<::tokuly::dev::v1::AccessToken> token;
  std::string secret{};
};

struct CreateWebhookRequest {
  std::string url{};
  std::string description{};
  std::vector<std::string> event_types;
  std::string bot_id{};
};

struct CreateWebhookResponse {
  std::unique_ptr<::tokuly::dev::v1::Webhook> webhook;
  std::string secret{};
};

struct DeleteAppRequest {
  std::string app_id{};
};

struct DeleteAppResponse {
};

struct DeleteBotRequest {
  std::string bot_id{};
};

struct DeleteBotResponse {
};

struct DeleteMiniAppRequest {
  std::string app_id{};
};

struct DeleteMiniAppResponse {
};

struct DeleteWebhookRequest {
  std::string webhook_id{};
};

struct DeleteWebhookResponse {
};

struct Delivery {
  std::string id{};
  std::string webhook_id{};
  std::string event_id{};
  std::string event_type{};
  ::tokuly::dev::v1::DeliveryStatus status{};
  int32_t attempt_count{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp next_attempt_at{};
  ::tokuly::Timestamp completed_at{};
  std::string replay_of{};
  std::vector<std::unique_ptr<::tokuly::dev::v1::DeliveryAttempt>> attempts;
  std::string payload{};
};

struct DeliveryAttempt {
  ::tokuly::Timestamp at{};
  int32_t status_code{};
  int32_t latency_ms{};
  std::string response_snippet{};
  std::string error{};
};

struct DenyAuthorizationRequest {
  std::unique_ptr<::tokuly::dev::v1::AuthorizationRequest> request;
};

struct DenyAuthorizationResponse {
  std::string redirect_url{};
};

struct DenyDeviceRequest {
  std::string user_code{};
};

struct DenyDeviceResponse {
};

struct GetAppRequest {
  std::string app_id{};
};

struct GetAppResponse {
  std::unique_ptr<::tokuly::dev::v1::App> app;
};

struct GetBotRequest {
  std::string bot_id{};
};

struct GetBotResponse {
  std::unique_ptr<::tokuly::dev::v1::Bot> bot;
};

struct GetConsentRequest {
  std::unique_ptr<::tokuly::dev::v1::AuthorizationRequest> request;
};

struct GetConsentResponse {
  struct Oneof_result_consent { std::unique_ptr<::tokuly::dev::v1::Consent> value; };
  struct Oneof_result_redirect_url { std::string value; };
  enum class ResultCase { kNone = 0, kConsent, kRedirectUrl };
  std::variant<std::monostate, Oneof_result_consent, Oneof_result_redirect_url> result;
  ResultCase result_case() const {
    if (std::holds_alternative<Oneof_result_consent>(result)) return ResultCase::kConsent;
    if (std::holds_alternative<Oneof_result_redirect_url>(result)) return ResultCase::kRedirectUrl;
    return ResultCase::kNone;
  }
};

struct GetCurrentTokenRequest {
};

struct GetCurrentTokenResponse {
  ::tokuly::dev::v1::CredentialKind kind{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::vector<std::string> scopes;
  ::tokuly::Timestamp expires_at{};
  std::unique_ptr<::tokuly::dev::v1::PublicApp> app;
  int32_t rate_limit_per_minute{};
  std::string credential_id{};
};

struct GetDeliveryRequest {
  std::string delivery_id{};
};

struct GetDeliveryResponse {
  std::unique_ptr<::tokuly::dev::v1::Delivery> delivery;
};

struct GetDeviceConsentRequest {
  std::string user_code{};
};

struct GetDeviceConsentResponse {
  std::unique_ptr<::tokuly::dev::v1::Consent> consent;
};

struct GetMethodRequest {
  std::string path{};
};

struct GetMethodResponse {
  std::unique_ptr<::tokuly::dev::v1::ApiMethod> method;
};

struct GetMiniAppPeopleRequest {
  std::string app_id{};
  std::vector<std::string> user_ids;
};

struct GetMiniAppPeopleResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::MiniAppPerson>> people;
};

struct GetMiniAppRequest {
  std::string app_id{};
};

struct GetMiniAppResponse {
  std::unique_ptr<::tokuly::dev::v1::MiniApp> mini_app;
  std::vector<std::string> granted_scopes;
};

struct GetMiniAppReviewRequest {
  std::string app_id{};
};

struct GetMiniAppReviewResponse {
  std::unique_ptr<::tokuly::dev::v1::MiniAppReview> review;
};

struct GetPublicAppRequest {
  std::string app_id{};
};

struct GetPublicAppResponse {
  std::unique_ptr<::tokuly::dev::v1::PublicApp> app;
};

struct GetUsageRequest {
  int32_t days{};
  struct Oneof_subject_token_id { std::string value; };
  struct Oneof_subject_app_id { std::string value; };
  struct Oneof_subject_bot_id { std::string value; };
  enum class SubjectCase { kNone = 0, kTokenId, kAppId, kBotId };
  std::variant<std::monostate, Oneof_subject_token_id, Oneof_subject_app_id, Oneof_subject_bot_id> subject;
  SubjectCase subject_case() const {
    if (std::holds_alternative<Oneof_subject_token_id>(subject)) return SubjectCase::kTokenId;
    if (std::holds_alternative<Oneof_subject_app_id>(subject)) return SubjectCase::kAppId;
    if (std::holds_alternative<Oneof_subject_bot_id>(subject)) return SubjectCase::kBotId;
    return SubjectCase::kNone;
  }
};

struct GetUsageResponse {
  int64_t requests{};
  int64_t errors{};
  std::vector<std::unique_ptr<::tokuly::dev::v1::UsageDay>> days;
  std::vector<std::unique_ptr<::tokuly::dev::v1::UsageMethod>> methods;
};

struct GetWebhookRequest {
  std::string webhook_id{};
};

struct GetWebhookResponse {
  std::unique_ptr<::tokuly::dev::v1::Webhook> webhook;
};

struct GrantMiniAppRequest {
  std::string app_id{};
  std::vector<std::string> scopes;
};

struct GrantMiniAppResponse {
  std::vector<std::string> granted_scopes;
};

struct ListAppUsersRequest {
  std::string app_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListAppUsersResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::AppUser>> users;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListAppsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListAppsResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::App>> apps;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListAuthorizedAppsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListAuthorizedAppsResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::AuthorizedApp>> apps;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListBotTokensRequest {
  std::string bot_id{};
};

struct ListBotTokensResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::AccessToken>> tokens;
};

struct ListBotTransfersRequest {
};

struct ListBotTransfersResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::BotTransfer>> outgoing;
  std::vector<std::unique_ptr<::tokuly::dev::v1::BotTransfer>> incoming;
};

struct ListBotsRequest {
};

struct ListBotsResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::Bot>> bots;
  int32_t max_bots{};
};

struct ListDeliveriesRequest {
  std::string webhook_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  ::tokuly::dev::v1::DeliveryStatus status{};
};

struct ListDeliveriesResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::Delivery>> deliveries;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListEventTypesRequest {
};

struct ListEventTypesResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::WebhookEventType>> event_types;
};

struct ListMiniAppReviewsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListMiniAppReviewsResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::MiniAppReview>> reviews;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListMiniAppScopesRequest {
};

struct ListMiniAppScopesResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::MiniAppScope>> scopes;
};

struct ListMiniAppsRequest {
  std::string query{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListMiniAppsResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::MiniApp>> mini_apps;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListScopesRequest {
};

struct ListScopesResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::ScopeInfo>> scopes;
};

struct ListServicesRequest {
  std::string domain{};
};

struct ListServicesResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::ApiService>> services;
};

struct ListTokensRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListTokensResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::AccessToken>> tokens;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListWebhooksRequest {
  std::string bot_id{};
};

struct ListWebhooksResponse {
  std::vector<std::unique_ptr<::tokuly::dev::v1::Webhook>> webhooks;
};

struct MiniApp {
  std::string app_id{};
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::Image> icon;
  std::string launch_url{};
  std::string origin{};
  std::vector<std::unique_ptr<::tokuly::dev::v1::MiniAppScope>> scopes;
  std::unique_ptr<::tokuly::common::v1::UserSummary> developer;
};

struct MiniAppManifest {
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::Image> icon;
  std::string launch_url{};
  std::vector<std::string> scopes;
};

struct MiniAppPerson {
  std::string user_id{};
  std::string app_user_id{};
  std::string name{};
  std::string avatar_url{};
};

struct MiniAppReview {
  std::string app_id{};
  std::unique_ptr<::tokuly::dev::v1::PublicApp> app;
  std::unique_ptr<::tokuly::dev::v1::MiniAppManifest> draft;
  ::tokuly::dev::v1::MiniAppReviewState state{};
  int32_t revision{};
  std::string review_note{};
  ::tokuly::Timestamp submitted_at{};
  ::tokuly::Timestamp reviewed_at{};
  std::unique_ptr<::tokuly::dev::v1::MiniAppManifest> live;
  ::tokuly::Timestamp approved_at{};
};

struct MiniAppScope {
  std::string scope{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> description;
};

struct OfferBotTransferRequest {
  std::string bot_id{};
  std::string user_id{};
};

struct OfferBotTransferResponse {
  std::unique_ptr<::tokuly::dev::v1::BotTransfer> transfer;
};

struct PingWebhookRequest {
  std::string webhook_id{};
};

struct PingWebhookResponse {
  std::unique_ptr<::tokuly::dev::v1::Delivery> delivery;
};

struct PublicApp {
  std::string id{};
  std::string name{};
  std::string description{};
  std::unique_ptr<::tokuly::common::v1::Image> icon;
  std::string homepage_url{};
  std::string privacy_policy_url{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> owner;
  ::tokuly::Timestamp created_at{};
  int32_t user_count{};
};

struct ReplayDeliveryRequest {
  std::string delivery_id{};
};

struct ReplayDeliveryResponse {
  std::unique_ptr<::tokuly::dev::v1::Delivery> delivery;
};

struct ReviewMiniAppRequest {
  std::string app_id{};
  int32_t revision{};
  bool approve{};
  std::string note{};
};

struct ReviewMiniAppResponse {
  std::unique_ptr<::tokuly::dev::v1::MiniAppReview> review;
};

struct RevokeAuthorizedAppRequest {
  std::string app_id{};
};

struct RevokeAuthorizedAppResponse {
};

struct RevokeBotTokenRequest {
  std::string token_id{};
};

struct RevokeBotTokenResponse {
};

struct RevokeMiniAppGrantRequest {
  std::string app_id{};
};

struct RevokeMiniAppGrantResponse {
};

struct RevokeTokenRequest {
  std::string token_id{};
};

struct RevokeTokenResponse {
};

struct RotateClientSecretRequest {
  std::string app_id{};
  bool revoke_previous{};
};

struct RotateClientSecretResponse {
  std::unique_ptr<::tokuly::dev::v1::App> app;
  std::string client_secret{};
};

struct RotateWebhookSecretRequest {
  std::string webhook_id{};
};

struct RotateWebhookSecretResponse {
  std::unique_ptr<::tokuly::dev::v1::Webhook> webhook;
  std::string secret{};
};

struct ScopeInfo {
  std::string scope{};
  std::string domain{};
  bool write{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> description;
  bool sensitive{};
};

struct SetBotDisabledRequest {
  std::string bot_id{};
  bool disabled{};
};

struct SetBotDisabledResponse {
  std::unique_ptr<::tokuly::dev::v1::Bot> bot;
};

struct SetMiniAppManifestRequest {
  std::string app_id{};
  std::string name{};
  std::optional<std::string> icon_asset_id;
  std::string launch_url{};
  std::vector<std::string> scopes;
};

struct SetMiniAppManifestResponse {
  std::unique_ptr<::tokuly::dev::v1::MiniAppReview> review;
};

struct StartMiniAppSignInRequest {
  std::string app_id{};
  std::string code_challenge{};
};

struct StartMiniAppSignInResponse {
  std::string code{};
};

struct SubmitMiniAppRequest {
  std::string app_id{};
};

struct SubmitMiniAppResponse {
  std::unique_ptr<::tokuly::dev::v1::MiniAppReview> review;
};

struct UpdateAppRequest {
  std::string app_id{};
  std::string name{};
  std::string description{};
  std::string homepage_url{};
  std::string privacy_policy_url{};
  std::vector<std::string> redirect_uris;
  std::vector<std::string> scopes;
  std::optional<std::string> icon_asset_id;
  bool device_flow{};
};

struct UpdateAppResponse {
  std::unique_ptr<::tokuly::dev::v1::App> app;
};

struct UpdateBotRequest {
  std::string bot_id{};
  std::optional<std::string> display_name;
  std::optional<std::string> handle;
  std::optional<std::string> bio;
  std::optional<std::string> avatar_asset_id;
};

struct UpdateBotResponse {
  std::unique_ptr<::tokuly::dev::v1::Bot> bot;
};

struct UpdateWebhookRequest {
  std::string webhook_id{};
  std::string url{};
  std::string description{};
  std::vector<std::string> event_types;
  bool paused{};
};

struct UpdateWebhookResponse {
  std::unique_ptr<::tokuly::dev::v1::Webhook> webhook;
};

struct UsageDay {
  std::string date{};
  int64_t requests{};
  int64_t errors{};
};

struct UsageMethod {
  std::string procedure{};
  int64_t requests{};
  int64_t errors{};
  int32_t average_ms{};
};

struct Webhook {
  std::string id{};
  std::string account_id{};
  std::string url{};
  std::string description{};
  std::vector<std::string> event_types;
  ::tokuly::dev::v1::WebhookStatus status{};
  std::string disabled_reason{};
  std::string secret_hint{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp updated_at{};
  ::tokuly::Timestamp last_success_at{};
  ::tokuly::Timestamp last_failure_at{};
  int32_t consecutive_failures{};
  ::tokuly::Timestamp previous_secret_expires_at{};
};

struct WebhookEventType {
  std::string type{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> description;
  std::string scope{};
  std::string payload{};
};

inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::ApiAccess value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ApiAccess& out);
inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::AppClientType value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AppClientType& out);
inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::AppStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AppStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::CredentialKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CredentialKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::DeliveryStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeliveryStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::MiniAppReviewState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::MiniAppReviewState& out);
inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::TokenExpiry value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::TokenExpiry& out);
inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::WebhookStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::WebhookStatus& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::AcceptBotTransferRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AcceptBotTransferRequest& out);
inline bool operator==(const ::tokuly::dev::v1::AcceptBotTransferRequest& a, const ::tokuly::dev::v1::AcceptBotTransferRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::AcceptBotTransferRequest& a, const ::tokuly::dev::v1::AcceptBotTransferRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::AcceptBotTransferResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AcceptBotTransferResponse& out);
inline bool operator==(const ::tokuly::dev::v1::AcceptBotTransferResponse& a, const ::tokuly::dev::v1::AcceptBotTransferResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::AcceptBotTransferResponse& a, const ::tokuly::dev::v1::AcceptBotTransferResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::AccessToken& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AccessToken& out);
inline bool operator==(const ::tokuly::dev::v1::AccessToken& a, const ::tokuly::dev::v1::AccessToken& b);
inline bool operator!=(const ::tokuly::dev::v1::AccessToken& a, const ::tokuly::dev::v1::AccessToken& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ApiMethod& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ApiMethod& out);
inline bool operator==(const ::tokuly::dev::v1::ApiMethod& a, const ::tokuly::dev::v1::ApiMethod& b);
inline bool operator!=(const ::tokuly::dev::v1::ApiMethod& a, const ::tokuly::dev::v1::ApiMethod& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ApiService& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ApiService& out);
inline bool operator==(const ::tokuly::dev::v1::ApiService& a, const ::tokuly::dev::v1::ApiService& b);
inline bool operator!=(const ::tokuly::dev::v1::ApiService& a, const ::tokuly::dev::v1::ApiService& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::App& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::App& out);
inline bool operator==(const ::tokuly::dev::v1::App& a, const ::tokuly::dev::v1::App& b);
inline bool operator!=(const ::tokuly::dev::v1::App& a, const ::tokuly::dev::v1::App& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::AppUser& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AppUser& out);
inline bool operator==(const ::tokuly::dev::v1::AppUser& a, const ::tokuly::dev::v1::AppUser& b);
inline bool operator!=(const ::tokuly::dev::v1::AppUser& a, const ::tokuly::dev::v1::AppUser& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ApproveAuthorizationRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ApproveAuthorizationRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ApproveAuthorizationRequest& a, const ::tokuly::dev::v1::ApproveAuthorizationRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ApproveAuthorizationRequest& a, const ::tokuly::dev::v1::ApproveAuthorizationRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ApproveAuthorizationResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ApproveAuthorizationResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ApproveAuthorizationResponse& a, const ::tokuly::dev::v1::ApproveAuthorizationResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ApproveAuthorizationResponse& a, const ::tokuly::dev::v1::ApproveAuthorizationResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ApproveDeviceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ApproveDeviceRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ApproveDeviceRequest& a, const ::tokuly::dev::v1::ApproveDeviceRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ApproveDeviceRequest& a, const ::tokuly::dev::v1::ApproveDeviceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ApproveDeviceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ApproveDeviceResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ApproveDeviceResponse& a, const ::tokuly::dev::v1::ApproveDeviceResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ApproveDeviceResponse& a, const ::tokuly::dev::v1::ApproveDeviceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::AuthorizationRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AuthorizationRequest& out);
inline bool operator==(const ::tokuly::dev::v1::AuthorizationRequest& a, const ::tokuly::dev::v1::AuthorizationRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::AuthorizationRequest& a, const ::tokuly::dev::v1::AuthorizationRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::AuthorizedApp& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AuthorizedApp& out);
inline bool operator==(const ::tokuly::dev::v1::AuthorizedApp& a, const ::tokuly::dev::v1::AuthorizedApp& b);
inline bool operator!=(const ::tokuly::dev::v1::AuthorizedApp& a, const ::tokuly::dev::v1::AuthorizedApp& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::Bot& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::Bot& out);
inline bool operator==(const ::tokuly::dev::v1::Bot& a, const ::tokuly::dev::v1::Bot& b);
inline bool operator!=(const ::tokuly::dev::v1::Bot& a, const ::tokuly::dev::v1::Bot& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::BotTransfer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::BotTransfer& out);
inline bool operator==(const ::tokuly::dev::v1::BotTransfer& a, const ::tokuly::dev::v1::BotTransfer& b);
inline bool operator!=(const ::tokuly::dev::v1::BotTransfer& a, const ::tokuly::dev::v1::BotTransfer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CancelBotTransferRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CancelBotTransferRequest& out);
inline bool operator==(const ::tokuly::dev::v1::CancelBotTransferRequest& a, const ::tokuly::dev::v1::CancelBotTransferRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::CancelBotTransferRequest& a, const ::tokuly::dev::v1::CancelBotTransferRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CancelBotTransferResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CancelBotTransferResponse& out);
inline bool operator==(const ::tokuly::dev::v1::CancelBotTransferResponse& a, const ::tokuly::dev::v1::CancelBotTransferResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::CancelBotTransferResponse& a, const ::tokuly::dev::v1::CancelBotTransferResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CheckMiniAppFriendsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CheckMiniAppFriendsRequest& out);
inline bool operator==(const ::tokuly::dev::v1::CheckMiniAppFriendsRequest& a, const ::tokuly::dev::v1::CheckMiniAppFriendsRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::CheckMiniAppFriendsRequest& a, const ::tokuly::dev::v1::CheckMiniAppFriendsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CheckMiniAppFriendsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CheckMiniAppFriendsResponse& out);
inline bool operator==(const ::tokuly::dev::v1::CheckMiniAppFriendsResponse& a, const ::tokuly::dev::v1::CheckMiniAppFriendsResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::CheckMiniAppFriendsResponse& a, const ::tokuly::dev::v1::CheckMiniAppFriendsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::Consent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::Consent& out);
inline bool operator==(const ::tokuly::dev::v1::Consent& a, const ::tokuly::dev::v1::Consent& b);
inline bool operator!=(const ::tokuly::dev::v1::Consent& a, const ::tokuly::dev::v1::Consent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateAppRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateAppRequest& out);
inline bool operator==(const ::tokuly::dev::v1::CreateAppRequest& a, const ::tokuly::dev::v1::CreateAppRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::CreateAppRequest& a, const ::tokuly::dev::v1::CreateAppRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateAppResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateAppResponse& out);
inline bool operator==(const ::tokuly::dev::v1::CreateAppResponse& a, const ::tokuly::dev::v1::CreateAppResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::CreateAppResponse& a, const ::tokuly::dev::v1::CreateAppResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateBotRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateBotRequest& out);
inline bool operator==(const ::tokuly::dev::v1::CreateBotRequest& a, const ::tokuly::dev::v1::CreateBotRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::CreateBotRequest& a, const ::tokuly::dev::v1::CreateBotRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateBotResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateBotResponse& out);
inline bool operator==(const ::tokuly::dev::v1::CreateBotResponse& a, const ::tokuly::dev::v1::CreateBotResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::CreateBotResponse& a, const ::tokuly::dev::v1::CreateBotResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateBotTokenRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateBotTokenRequest& out);
inline bool operator==(const ::tokuly::dev::v1::CreateBotTokenRequest& a, const ::tokuly::dev::v1::CreateBotTokenRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::CreateBotTokenRequest& a, const ::tokuly::dev::v1::CreateBotTokenRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateBotTokenResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateBotTokenResponse& out);
inline bool operator==(const ::tokuly::dev::v1::CreateBotTokenResponse& a, const ::tokuly::dev::v1::CreateBotTokenResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::CreateBotTokenResponse& a, const ::tokuly::dev::v1::CreateBotTokenResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateTokenRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateTokenRequest& out);
inline bool operator==(const ::tokuly::dev::v1::CreateTokenRequest& a, const ::tokuly::dev::v1::CreateTokenRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::CreateTokenRequest& a, const ::tokuly::dev::v1::CreateTokenRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateTokenResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateTokenResponse& out);
inline bool operator==(const ::tokuly::dev::v1::CreateTokenResponse& a, const ::tokuly::dev::v1::CreateTokenResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::CreateTokenResponse& a, const ::tokuly::dev::v1::CreateTokenResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateWebhookRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateWebhookRequest& out);
inline bool operator==(const ::tokuly::dev::v1::CreateWebhookRequest& a, const ::tokuly::dev::v1::CreateWebhookRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::CreateWebhookRequest& a, const ::tokuly::dev::v1::CreateWebhookRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateWebhookResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateWebhookResponse& out);
inline bool operator==(const ::tokuly::dev::v1::CreateWebhookResponse& a, const ::tokuly::dev::v1::CreateWebhookResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::CreateWebhookResponse& a, const ::tokuly::dev::v1::CreateWebhookResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteAppRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteAppRequest& out);
inline bool operator==(const ::tokuly::dev::v1::DeleteAppRequest& a, const ::tokuly::dev::v1::DeleteAppRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::DeleteAppRequest& a, const ::tokuly::dev::v1::DeleteAppRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteAppResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteAppResponse& out);
inline bool operator==(const ::tokuly::dev::v1::DeleteAppResponse& a, const ::tokuly::dev::v1::DeleteAppResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::DeleteAppResponse& a, const ::tokuly::dev::v1::DeleteAppResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteBotRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteBotRequest& out);
inline bool operator==(const ::tokuly::dev::v1::DeleteBotRequest& a, const ::tokuly::dev::v1::DeleteBotRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::DeleteBotRequest& a, const ::tokuly::dev::v1::DeleteBotRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteBotResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteBotResponse& out);
inline bool operator==(const ::tokuly::dev::v1::DeleteBotResponse& a, const ::tokuly::dev::v1::DeleteBotResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::DeleteBotResponse& a, const ::tokuly::dev::v1::DeleteBotResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteMiniAppRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteMiniAppRequest& out);
inline bool operator==(const ::tokuly::dev::v1::DeleteMiniAppRequest& a, const ::tokuly::dev::v1::DeleteMiniAppRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::DeleteMiniAppRequest& a, const ::tokuly::dev::v1::DeleteMiniAppRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteMiniAppResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteMiniAppResponse& out);
inline bool operator==(const ::tokuly::dev::v1::DeleteMiniAppResponse& a, const ::tokuly::dev::v1::DeleteMiniAppResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::DeleteMiniAppResponse& a, const ::tokuly::dev::v1::DeleteMiniAppResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteWebhookRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteWebhookRequest& out);
inline bool operator==(const ::tokuly::dev::v1::DeleteWebhookRequest& a, const ::tokuly::dev::v1::DeleteWebhookRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::DeleteWebhookRequest& a, const ::tokuly::dev::v1::DeleteWebhookRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteWebhookResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteWebhookResponse& out);
inline bool operator==(const ::tokuly::dev::v1::DeleteWebhookResponse& a, const ::tokuly::dev::v1::DeleteWebhookResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::DeleteWebhookResponse& a, const ::tokuly::dev::v1::DeleteWebhookResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::Delivery& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::Delivery& out);
inline bool operator==(const ::tokuly::dev::v1::Delivery& a, const ::tokuly::dev::v1::Delivery& b);
inline bool operator!=(const ::tokuly::dev::v1::Delivery& a, const ::tokuly::dev::v1::Delivery& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeliveryAttempt& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeliveryAttempt& out);
inline bool operator==(const ::tokuly::dev::v1::DeliveryAttempt& a, const ::tokuly::dev::v1::DeliveryAttempt& b);
inline bool operator!=(const ::tokuly::dev::v1::DeliveryAttempt& a, const ::tokuly::dev::v1::DeliveryAttempt& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DenyAuthorizationRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DenyAuthorizationRequest& out);
inline bool operator==(const ::tokuly::dev::v1::DenyAuthorizationRequest& a, const ::tokuly::dev::v1::DenyAuthorizationRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::DenyAuthorizationRequest& a, const ::tokuly::dev::v1::DenyAuthorizationRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DenyAuthorizationResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DenyAuthorizationResponse& out);
inline bool operator==(const ::tokuly::dev::v1::DenyAuthorizationResponse& a, const ::tokuly::dev::v1::DenyAuthorizationResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::DenyAuthorizationResponse& a, const ::tokuly::dev::v1::DenyAuthorizationResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DenyDeviceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DenyDeviceRequest& out);
inline bool operator==(const ::tokuly::dev::v1::DenyDeviceRequest& a, const ::tokuly::dev::v1::DenyDeviceRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::DenyDeviceRequest& a, const ::tokuly::dev::v1::DenyDeviceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DenyDeviceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DenyDeviceResponse& out);
inline bool operator==(const ::tokuly::dev::v1::DenyDeviceResponse& a, const ::tokuly::dev::v1::DenyDeviceResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::DenyDeviceResponse& a, const ::tokuly::dev::v1::DenyDeviceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetAppRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetAppRequest& out);
inline bool operator==(const ::tokuly::dev::v1::GetAppRequest& a, const ::tokuly::dev::v1::GetAppRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::GetAppRequest& a, const ::tokuly::dev::v1::GetAppRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetAppResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetAppResponse& out);
inline bool operator==(const ::tokuly::dev::v1::GetAppResponse& a, const ::tokuly::dev::v1::GetAppResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::GetAppResponse& a, const ::tokuly::dev::v1::GetAppResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetBotRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetBotRequest& out);
inline bool operator==(const ::tokuly::dev::v1::GetBotRequest& a, const ::tokuly::dev::v1::GetBotRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::GetBotRequest& a, const ::tokuly::dev::v1::GetBotRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetBotResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetBotResponse& out);
inline bool operator==(const ::tokuly::dev::v1::GetBotResponse& a, const ::tokuly::dev::v1::GetBotResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::GetBotResponse& a, const ::tokuly::dev::v1::GetBotResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetConsentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetConsentRequest& out);
inline bool operator==(const ::tokuly::dev::v1::GetConsentRequest& a, const ::tokuly::dev::v1::GetConsentRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::GetConsentRequest& a, const ::tokuly::dev::v1::GetConsentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetConsentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetConsentResponse& out);
inline bool operator==(const ::tokuly::dev::v1::GetConsentResponse& a, const ::tokuly::dev::v1::GetConsentResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::GetConsentResponse& a, const ::tokuly::dev::v1::GetConsentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetCurrentTokenRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetCurrentTokenRequest& out);
inline bool operator==(const ::tokuly::dev::v1::GetCurrentTokenRequest& a, const ::tokuly::dev::v1::GetCurrentTokenRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::GetCurrentTokenRequest& a, const ::tokuly::dev::v1::GetCurrentTokenRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetCurrentTokenResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetCurrentTokenResponse& out);
inline bool operator==(const ::tokuly::dev::v1::GetCurrentTokenResponse& a, const ::tokuly::dev::v1::GetCurrentTokenResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::GetCurrentTokenResponse& a, const ::tokuly::dev::v1::GetCurrentTokenResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetDeliveryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetDeliveryRequest& out);
inline bool operator==(const ::tokuly::dev::v1::GetDeliveryRequest& a, const ::tokuly::dev::v1::GetDeliveryRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::GetDeliveryRequest& a, const ::tokuly::dev::v1::GetDeliveryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetDeliveryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetDeliveryResponse& out);
inline bool operator==(const ::tokuly::dev::v1::GetDeliveryResponse& a, const ::tokuly::dev::v1::GetDeliveryResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::GetDeliveryResponse& a, const ::tokuly::dev::v1::GetDeliveryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetDeviceConsentRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetDeviceConsentRequest& out);
inline bool operator==(const ::tokuly::dev::v1::GetDeviceConsentRequest& a, const ::tokuly::dev::v1::GetDeviceConsentRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::GetDeviceConsentRequest& a, const ::tokuly::dev::v1::GetDeviceConsentRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetDeviceConsentResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetDeviceConsentResponse& out);
inline bool operator==(const ::tokuly::dev::v1::GetDeviceConsentResponse& a, const ::tokuly::dev::v1::GetDeviceConsentResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::GetDeviceConsentResponse& a, const ::tokuly::dev::v1::GetDeviceConsentResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMethodRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMethodRequest& out);
inline bool operator==(const ::tokuly::dev::v1::GetMethodRequest& a, const ::tokuly::dev::v1::GetMethodRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::GetMethodRequest& a, const ::tokuly::dev::v1::GetMethodRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMethodResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMethodResponse& out);
inline bool operator==(const ::tokuly::dev::v1::GetMethodResponse& a, const ::tokuly::dev::v1::GetMethodResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::GetMethodResponse& a, const ::tokuly::dev::v1::GetMethodResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMiniAppPeopleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMiniAppPeopleRequest& out);
inline bool operator==(const ::tokuly::dev::v1::GetMiniAppPeopleRequest& a, const ::tokuly::dev::v1::GetMiniAppPeopleRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::GetMiniAppPeopleRequest& a, const ::tokuly::dev::v1::GetMiniAppPeopleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMiniAppPeopleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMiniAppPeopleResponse& out);
inline bool operator==(const ::tokuly::dev::v1::GetMiniAppPeopleResponse& a, const ::tokuly::dev::v1::GetMiniAppPeopleResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::GetMiniAppPeopleResponse& a, const ::tokuly::dev::v1::GetMiniAppPeopleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMiniAppRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMiniAppRequest& out);
inline bool operator==(const ::tokuly::dev::v1::GetMiniAppRequest& a, const ::tokuly::dev::v1::GetMiniAppRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::GetMiniAppRequest& a, const ::tokuly::dev::v1::GetMiniAppRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMiniAppResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMiniAppResponse& out);
inline bool operator==(const ::tokuly::dev::v1::GetMiniAppResponse& a, const ::tokuly::dev::v1::GetMiniAppResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::GetMiniAppResponse& a, const ::tokuly::dev::v1::GetMiniAppResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMiniAppReviewRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMiniAppReviewRequest& out);
inline bool operator==(const ::tokuly::dev::v1::GetMiniAppReviewRequest& a, const ::tokuly::dev::v1::GetMiniAppReviewRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::GetMiniAppReviewRequest& a, const ::tokuly::dev::v1::GetMiniAppReviewRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMiniAppReviewResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMiniAppReviewResponse& out);
inline bool operator==(const ::tokuly::dev::v1::GetMiniAppReviewResponse& a, const ::tokuly::dev::v1::GetMiniAppReviewResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::GetMiniAppReviewResponse& a, const ::tokuly::dev::v1::GetMiniAppReviewResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetPublicAppRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetPublicAppRequest& out);
inline bool operator==(const ::tokuly::dev::v1::GetPublicAppRequest& a, const ::tokuly::dev::v1::GetPublicAppRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::GetPublicAppRequest& a, const ::tokuly::dev::v1::GetPublicAppRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetPublicAppResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetPublicAppResponse& out);
inline bool operator==(const ::tokuly::dev::v1::GetPublicAppResponse& a, const ::tokuly::dev::v1::GetPublicAppResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::GetPublicAppResponse& a, const ::tokuly::dev::v1::GetPublicAppResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetUsageRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetUsageRequest& out);
inline bool operator==(const ::tokuly::dev::v1::GetUsageRequest& a, const ::tokuly::dev::v1::GetUsageRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::GetUsageRequest& a, const ::tokuly::dev::v1::GetUsageRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetUsageResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetUsageResponse& out);
inline bool operator==(const ::tokuly::dev::v1::GetUsageResponse& a, const ::tokuly::dev::v1::GetUsageResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::GetUsageResponse& a, const ::tokuly::dev::v1::GetUsageResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetWebhookRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetWebhookRequest& out);
inline bool operator==(const ::tokuly::dev::v1::GetWebhookRequest& a, const ::tokuly::dev::v1::GetWebhookRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::GetWebhookRequest& a, const ::tokuly::dev::v1::GetWebhookRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetWebhookResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetWebhookResponse& out);
inline bool operator==(const ::tokuly::dev::v1::GetWebhookResponse& a, const ::tokuly::dev::v1::GetWebhookResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::GetWebhookResponse& a, const ::tokuly::dev::v1::GetWebhookResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GrantMiniAppRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GrantMiniAppRequest& out);
inline bool operator==(const ::tokuly::dev::v1::GrantMiniAppRequest& a, const ::tokuly::dev::v1::GrantMiniAppRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::GrantMiniAppRequest& a, const ::tokuly::dev::v1::GrantMiniAppRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GrantMiniAppResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GrantMiniAppResponse& out);
inline bool operator==(const ::tokuly::dev::v1::GrantMiniAppResponse& a, const ::tokuly::dev::v1::GrantMiniAppResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::GrantMiniAppResponse& a, const ::tokuly::dev::v1::GrantMiniAppResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListAppUsersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListAppUsersRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ListAppUsersRequest& a, const ::tokuly::dev::v1::ListAppUsersRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ListAppUsersRequest& a, const ::tokuly::dev::v1::ListAppUsersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListAppUsersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListAppUsersResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ListAppUsersResponse& a, const ::tokuly::dev::v1::ListAppUsersResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ListAppUsersResponse& a, const ::tokuly::dev::v1::ListAppUsersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListAppsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListAppsRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ListAppsRequest& a, const ::tokuly::dev::v1::ListAppsRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ListAppsRequest& a, const ::tokuly::dev::v1::ListAppsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListAppsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListAppsResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ListAppsResponse& a, const ::tokuly::dev::v1::ListAppsResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ListAppsResponse& a, const ::tokuly::dev::v1::ListAppsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListAuthorizedAppsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListAuthorizedAppsRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ListAuthorizedAppsRequest& a, const ::tokuly::dev::v1::ListAuthorizedAppsRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ListAuthorizedAppsRequest& a, const ::tokuly::dev::v1::ListAuthorizedAppsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListAuthorizedAppsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListAuthorizedAppsResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ListAuthorizedAppsResponse& a, const ::tokuly::dev::v1::ListAuthorizedAppsResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ListAuthorizedAppsResponse& a, const ::tokuly::dev::v1::ListAuthorizedAppsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListBotTokensRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListBotTokensRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ListBotTokensRequest& a, const ::tokuly::dev::v1::ListBotTokensRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ListBotTokensRequest& a, const ::tokuly::dev::v1::ListBotTokensRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListBotTokensResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListBotTokensResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ListBotTokensResponse& a, const ::tokuly::dev::v1::ListBotTokensResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ListBotTokensResponse& a, const ::tokuly::dev::v1::ListBotTokensResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListBotTransfersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListBotTransfersRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ListBotTransfersRequest& a, const ::tokuly::dev::v1::ListBotTransfersRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ListBotTransfersRequest& a, const ::tokuly::dev::v1::ListBotTransfersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListBotTransfersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListBotTransfersResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ListBotTransfersResponse& a, const ::tokuly::dev::v1::ListBotTransfersResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ListBotTransfersResponse& a, const ::tokuly::dev::v1::ListBotTransfersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListBotsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListBotsRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ListBotsRequest& a, const ::tokuly::dev::v1::ListBotsRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ListBotsRequest& a, const ::tokuly::dev::v1::ListBotsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListBotsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListBotsResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ListBotsResponse& a, const ::tokuly::dev::v1::ListBotsResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ListBotsResponse& a, const ::tokuly::dev::v1::ListBotsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListDeliveriesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListDeliveriesRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ListDeliveriesRequest& a, const ::tokuly::dev::v1::ListDeliveriesRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ListDeliveriesRequest& a, const ::tokuly::dev::v1::ListDeliveriesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListDeliveriesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListDeliveriesResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ListDeliveriesResponse& a, const ::tokuly::dev::v1::ListDeliveriesResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ListDeliveriesResponse& a, const ::tokuly::dev::v1::ListDeliveriesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListEventTypesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListEventTypesRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ListEventTypesRequest& a, const ::tokuly::dev::v1::ListEventTypesRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ListEventTypesRequest& a, const ::tokuly::dev::v1::ListEventTypesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListEventTypesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListEventTypesResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ListEventTypesResponse& a, const ::tokuly::dev::v1::ListEventTypesResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ListEventTypesResponse& a, const ::tokuly::dev::v1::ListEventTypesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListMiniAppReviewsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListMiniAppReviewsRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ListMiniAppReviewsRequest& a, const ::tokuly::dev::v1::ListMiniAppReviewsRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ListMiniAppReviewsRequest& a, const ::tokuly::dev::v1::ListMiniAppReviewsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListMiniAppReviewsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListMiniAppReviewsResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ListMiniAppReviewsResponse& a, const ::tokuly::dev::v1::ListMiniAppReviewsResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ListMiniAppReviewsResponse& a, const ::tokuly::dev::v1::ListMiniAppReviewsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListMiniAppScopesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListMiniAppScopesRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ListMiniAppScopesRequest& a, const ::tokuly::dev::v1::ListMiniAppScopesRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ListMiniAppScopesRequest& a, const ::tokuly::dev::v1::ListMiniAppScopesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListMiniAppScopesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListMiniAppScopesResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ListMiniAppScopesResponse& a, const ::tokuly::dev::v1::ListMiniAppScopesResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ListMiniAppScopesResponse& a, const ::tokuly::dev::v1::ListMiniAppScopesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListMiniAppsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListMiniAppsRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ListMiniAppsRequest& a, const ::tokuly::dev::v1::ListMiniAppsRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ListMiniAppsRequest& a, const ::tokuly::dev::v1::ListMiniAppsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListMiniAppsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListMiniAppsResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ListMiniAppsResponse& a, const ::tokuly::dev::v1::ListMiniAppsResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ListMiniAppsResponse& a, const ::tokuly::dev::v1::ListMiniAppsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListScopesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListScopesRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ListScopesRequest& a, const ::tokuly::dev::v1::ListScopesRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ListScopesRequest& a, const ::tokuly::dev::v1::ListScopesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListScopesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListScopesResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ListScopesResponse& a, const ::tokuly::dev::v1::ListScopesResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ListScopesResponse& a, const ::tokuly::dev::v1::ListScopesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListServicesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListServicesRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ListServicesRequest& a, const ::tokuly::dev::v1::ListServicesRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ListServicesRequest& a, const ::tokuly::dev::v1::ListServicesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListServicesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListServicesResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ListServicesResponse& a, const ::tokuly::dev::v1::ListServicesResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ListServicesResponse& a, const ::tokuly::dev::v1::ListServicesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListTokensRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListTokensRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ListTokensRequest& a, const ::tokuly::dev::v1::ListTokensRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ListTokensRequest& a, const ::tokuly::dev::v1::ListTokensRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListTokensResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListTokensResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ListTokensResponse& a, const ::tokuly::dev::v1::ListTokensResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ListTokensResponse& a, const ::tokuly::dev::v1::ListTokensResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListWebhooksRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListWebhooksRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ListWebhooksRequest& a, const ::tokuly::dev::v1::ListWebhooksRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ListWebhooksRequest& a, const ::tokuly::dev::v1::ListWebhooksRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListWebhooksResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListWebhooksResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ListWebhooksResponse& a, const ::tokuly::dev::v1::ListWebhooksResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ListWebhooksResponse& a, const ::tokuly::dev::v1::ListWebhooksResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::MiniApp& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::MiniApp& out);
inline bool operator==(const ::tokuly::dev::v1::MiniApp& a, const ::tokuly::dev::v1::MiniApp& b);
inline bool operator!=(const ::tokuly::dev::v1::MiniApp& a, const ::tokuly::dev::v1::MiniApp& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::MiniAppManifest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::MiniAppManifest& out);
inline bool operator==(const ::tokuly::dev::v1::MiniAppManifest& a, const ::tokuly::dev::v1::MiniAppManifest& b);
inline bool operator!=(const ::tokuly::dev::v1::MiniAppManifest& a, const ::tokuly::dev::v1::MiniAppManifest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::MiniAppPerson& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::MiniAppPerson& out);
inline bool operator==(const ::tokuly::dev::v1::MiniAppPerson& a, const ::tokuly::dev::v1::MiniAppPerson& b);
inline bool operator!=(const ::tokuly::dev::v1::MiniAppPerson& a, const ::tokuly::dev::v1::MiniAppPerson& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::MiniAppReview& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::MiniAppReview& out);
inline bool operator==(const ::tokuly::dev::v1::MiniAppReview& a, const ::tokuly::dev::v1::MiniAppReview& b);
inline bool operator!=(const ::tokuly::dev::v1::MiniAppReview& a, const ::tokuly::dev::v1::MiniAppReview& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::MiniAppScope& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::MiniAppScope& out);
inline bool operator==(const ::tokuly::dev::v1::MiniAppScope& a, const ::tokuly::dev::v1::MiniAppScope& b);
inline bool operator!=(const ::tokuly::dev::v1::MiniAppScope& a, const ::tokuly::dev::v1::MiniAppScope& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::OfferBotTransferRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::OfferBotTransferRequest& out);
inline bool operator==(const ::tokuly::dev::v1::OfferBotTransferRequest& a, const ::tokuly::dev::v1::OfferBotTransferRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::OfferBotTransferRequest& a, const ::tokuly::dev::v1::OfferBotTransferRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::OfferBotTransferResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::OfferBotTransferResponse& out);
inline bool operator==(const ::tokuly::dev::v1::OfferBotTransferResponse& a, const ::tokuly::dev::v1::OfferBotTransferResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::OfferBotTransferResponse& a, const ::tokuly::dev::v1::OfferBotTransferResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::PingWebhookRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::PingWebhookRequest& out);
inline bool operator==(const ::tokuly::dev::v1::PingWebhookRequest& a, const ::tokuly::dev::v1::PingWebhookRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::PingWebhookRequest& a, const ::tokuly::dev::v1::PingWebhookRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::PingWebhookResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::PingWebhookResponse& out);
inline bool operator==(const ::tokuly::dev::v1::PingWebhookResponse& a, const ::tokuly::dev::v1::PingWebhookResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::PingWebhookResponse& a, const ::tokuly::dev::v1::PingWebhookResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::PublicApp& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::PublicApp& out);
inline bool operator==(const ::tokuly::dev::v1::PublicApp& a, const ::tokuly::dev::v1::PublicApp& b);
inline bool operator!=(const ::tokuly::dev::v1::PublicApp& a, const ::tokuly::dev::v1::PublicApp& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ReplayDeliveryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ReplayDeliveryRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ReplayDeliveryRequest& a, const ::tokuly::dev::v1::ReplayDeliveryRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ReplayDeliveryRequest& a, const ::tokuly::dev::v1::ReplayDeliveryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ReplayDeliveryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ReplayDeliveryResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ReplayDeliveryResponse& a, const ::tokuly::dev::v1::ReplayDeliveryResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ReplayDeliveryResponse& a, const ::tokuly::dev::v1::ReplayDeliveryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ReviewMiniAppRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ReviewMiniAppRequest& out);
inline bool operator==(const ::tokuly::dev::v1::ReviewMiniAppRequest& a, const ::tokuly::dev::v1::ReviewMiniAppRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::ReviewMiniAppRequest& a, const ::tokuly::dev::v1::ReviewMiniAppRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ReviewMiniAppResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ReviewMiniAppResponse& out);
inline bool operator==(const ::tokuly::dev::v1::ReviewMiniAppResponse& a, const ::tokuly::dev::v1::ReviewMiniAppResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::ReviewMiniAppResponse& a, const ::tokuly::dev::v1::ReviewMiniAppResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeAuthorizedAppRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeAuthorizedAppRequest& out);
inline bool operator==(const ::tokuly::dev::v1::RevokeAuthorizedAppRequest& a, const ::tokuly::dev::v1::RevokeAuthorizedAppRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::RevokeAuthorizedAppRequest& a, const ::tokuly::dev::v1::RevokeAuthorizedAppRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeAuthorizedAppResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeAuthorizedAppResponse& out);
inline bool operator==(const ::tokuly::dev::v1::RevokeAuthorizedAppResponse& a, const ::tokuly::dev::v1::RevokeAuthorizedAppResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::RevokeAuthorizedAppResponse& a, const ::tokuly::dev::v1::RevokeAuthorizedAppResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeBotTokenRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeBotTokenRequest& out);
inline bool operator==(const ::tokuly::dev::v1::RevokeBotTokenRequest& a, const ::tokuly::dev::v1::RevokeBotTokenRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::RevokeBotTokenRequest& a, const ::tokuly::dev::v1::RevokeBotTokenRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeBotTokenResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeBotTokenResponse& out);
inline bool operator==(const ::tokuly::dev::v1::RevokeBotTokenResponse& a, const ::tokuly::dev::v1::RevokeBotTokenResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::RevokeBotTokenResponse& a, const ::tokuly::dev::v1::RevokeBotTokenResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeMiniAppGrantRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeMiniAppGrantRequest& out);
inline bool operator==(const ::tokuly::dev::v1::RevokeMiniAppGrantRequest& a, const ::tokuly::dev::v1::RevokeMiniAppGrantRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::RevokeMiniAppGrantRequest& a, const ::tokuly::dev::v1::RevokeMiniAppGrantRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeMiniAppGrantResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeMiniAppGrantResponse& out);
inline bool operator==(const ::tokuly::dev::v1::RevokeMiniAppGrantResponse& a, const ::tokuly::dev::v1::RevokeMiniAppGrantResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::RevokeMiniAppGrantResponse& a, const ::tokuly::dev::v1::RevokeMiniAppGrantResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeTokenRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeTokenRequest& out);
inline bool operator==(const ::tokuly::dev::v1::RevokeTokenRequest& a, const ::tokuly::dev::v1::RevokeTokenRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::RevokeTokenRequest& a, const ::tokuly::dev::v1::RevokeTokenRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeTokenResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeTokenResponse& out);
inline bool operator==(const ::tokuly::dev::v1::RevokeTokenResponse& a, const ::tokuly::dev::v1::RevokeTokenResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::RevokeTokenResponse& a, const ::tokuly::dev::v1::RevokeTokenResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RotateClientSecretRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RotateClientSecretRequest& out);
inline bool operator==(const ::tokuly::dev::v1::RotateClientSecretRequest& a, const ::tokuly::dev::v1::RotateClientSecretRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::RotateClientSecretRequest& a, const ::tokuly::dev::v1::RotateClientSecretRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RotateClientSecretResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RotateClientSecretResponse& out);
inline bool operator==(const ::tokuly::dev::v1::RotateClientSecretResponse& a, const ::tokuly::dev::v1::RotateClientSecretResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::RotateClientSecretResponse& a, const ::tokuly::dev::v1::RotateClientSecretResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RotateWebhookSecretRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RotateWebhookSecretRequest& out);
inline bool operator==(const ::tokuly::dev::v1::RotateWebhookSecretRequest& a, const ::tokuly::dev::v1::RotateWebhookSecretRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::RotateWebhookSecretRequest& a, const ::tokuly::dev::v1::RotateWebhookSecretRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RotateWebhookSecretResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RotateWebhookSecretResponse& out);
inline bool operator==(const ::tokuly::dev::v1::RotateWebhookSecretResponse& a, const ::tokuly::dev::v1::RotateWebhookSecretResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::RotateWebhookSecretResponse& a, const ::tokuly::dev::v1::RotateWebhookSecretResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ScopeInfo& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ScopeInfo& out);
inline bool operator==(const ::tokuly::dev::v1::ScopeInfo& a, const ::tokuly::dev::v1::ScopeInfo& b);
inline bool operator!=(const ::tokuly::dev::v1::ScopeInfo& a, const ::tokuly::dev::v1::ScopeInfo& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::SetBotDisabledRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::SetBotDisabledRequest& out);
inline bool operator==(const ::tokuly::dev::v1::SetBotDisabledRequest& a, const ::tokuly::dev::v1::SetBotDisabledRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::SetBotDisabledRequest& a, const ::tokuly::dev::v1::SetBotDisabledRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::SetBotDisabledResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::SetBotDisabledResponse& out);
inline bool operator==(const ::tokuly::dev::v1::SetBotDisabledResponse& a, const ::tokuly::dev::v1::SetBotDisabledResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::SetBotDisabledResponse& a, const ::tokuly::dev::v1::SetBotDisabledResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::SetMiniAppManifestRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::SetMiniAppManifestRequest& out);
inline bool operator==(const ::tokuly::dev::v1::SetMiniAppManifestRequest& a, const ::tokuly::dev::v1::SetMiniAppManifestRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::SetMiniAppManifestRequest& a, const ::tokuly::dev::v1::SetMiniAppManifestRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::SetMiniAppManifestResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::SetMiniAppManifestResponse& out);
inline bool operator==(const ::tokuly::dev::v1::SetMiniAppManifestResponse& a, const ::tokuly::dev::v1::SetMiniAppManifestResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::SetMiniAppManifestResponse& a, const ::tokuly::dev::v1::SetMiniAppManifestResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::StartMiniAppSignInRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::StartMiniAppSignInRequest& out);
inline bool operator==(const ::tokuly::dev::v1::StartMiniAppSignInRequest& a, const ::tokuly::dev::v1::StartMiniAppSignInRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::StartMiniAppSignInRequest& a, const ::tokuly::dev::v1::StartMiniAppSignInRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::StartMiniAppSignInResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::StartMiniAppSignInResponse& out);
inline bool operator==(const ::tokuly::dev::v1::StartMiniAppSignInResponse& a, const ::tokuly::dev::v1::StartMiniAppSignInResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::StartMiniAppSignInResponse& a, const ::tokuly::dev::v1::StartMiniAppSignInResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::SubmitMiniAppRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::SubmitMiniAppRequest& out);
inline bool operator==(const ::tokuly::dev::v1::SubmitMiniAppRequest& a, const ::tokuly::dev::v1::SubmitMiniAppRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::SubmitMiniAppRequest& a, const ::tokuly::dev::v1::SubmitMiniAppRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::SubmitMiniAppResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::SubmitMiniAppResponse& out);
inline bool operator==(const ::tokuly::dev::v1::SubmitMiniAppResponse& a, const ::tokuly::dev::v1::SubmitMiniAppResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::SubmitMiniAppResponse& a, const ::tokuly::dev::v1::SubmitMiniAppResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UpdateAppRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UpdateAppRequest& out);
inline bool operator==(const ::tokuly::dev::v1::UpdateAppRequest& a, const ::tokuly::dev::v1::UpdateAppRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::UpdateAppRequest& a, const ::tokuly::dev::v1::UpdateAppRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UpdateAppResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UpdateAppResponse& out);
inline bool operator==(const ::tokuly::dev::v1::UpdateAppResponse& a, const ::tokuly::dev::v1::UpdateAppResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::UpdateAppResponse& a, const ::tokuly::dev::v1::UpdateAppResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UpdateBotRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UpdateBotRequest& out);
inline bool operator==(const ::tokuly::dev::v1::UpdateBotRequest& a, const ::tokuly::dev::v1::UpdateBotRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::UpdateBotRequest& a, const ::tokuly::dev::v1::UpdateBotRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UpdateBotResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UpdateBotResponse& out);
inline bool operator==(const ::tokuly::dev::v1::UpdateBotResponse& a, const ::tokuly::dev::v1::UpdateBotResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::UpdateBotResponse& a, const ::tokuly::dev::v1::UpdateBotResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UpdateWebhookRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UpdateWebhookRequest& out);
inline bool operator==(const ::tokuly::dev::v1::UpdateWebhookRequest& a, const ::tokuly::dev::v1::UpdateWebhookRequest& b);
inline bool operator!=(const ::tokuly::dev::v1::UpdateWebhookRequest& a, const ::tokuly::dev::v1::UpdateWebhookRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UpdateWebhookResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UpdateWebhookResponse& out);
inline bool operator==(const ::tokuly::dev::v1::UpdateWebhookResponse& a, const ::tokuly::dev::v1::UpdateWebhookResponse& b);
inline bool operator!=(const ::tokuly::dev::v1::UpdateWebhookResponse& a, const ::tokuly::dev::v1::UpdateWebhookResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UsageDay& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UsageDay& out);
inline bool operator==(const ::tokuly::dev::v1::UsageDay& a, const ::tokuly::dev::v1::UsageDay& b);
inline bool operator!=(const ::tokuly::dev::v1::UsageDay& a, const ::tokuly::dev::v1::UsageDay& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UsageMethod& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UsageMethod& out);
inline bool operator==(const ::tokuly::dev::v1::UsageMethod& a, const ::tokuly::dev::v1::UsageMethod& b);
inline bool operator!=(const ::tokuly::dev::v1::UsageMethod& a, const ::tokuly::dev::v1::UsageMethod& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::Webhook& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::Webhook& out);
inline bool operator==(const ::tokuly::dev::v1::Webhook& a, const ::tokuly::dev::v1::Webhook& b);
inline bool operator!=(const ::tokuly::dev::v1::Webhook& a, const ::tokuly::dev::v1::Webhook& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::WebhookEventType& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::WebhookEventType& out);
inline bool operator==(const ::tokuly::dev::v1::WebhookEventType& a, const ::tokuly::dev::v1::WebhookEventType& b);
inline bool operator!=(const ::tokuly::dev::v1::WebhookEventType& a, const ::tokuly::dev::v1::WebhookEventType& b);

inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::ApiAccess value) {
  switch (value) {
    case ::tokuly::dev::v1::ApiAccess::API_ACCESS_UNSPECIFIED: return ::tokuly::Json("API_ACCESS_UNSPECIFIED");
    case ::tokuly::dev::v1::ApiAccess::API_ACCESS_SCOPE: return ::tokuly::Json("API_ACCESS_SCOPE");
    case ::tokuly::dev::v1::ApiAccess::API_ACCESS_ANY_TOKEN: return ::tokuly::Json("API_ACCESS_ANY_TOKEN");
    case ::tokuly::dev::v1::ApiAccess::API_ACCESS_SESSION_ONLY: return ::tokuly::Json("API_ACCESS_SESSION_ONLY");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ApiAccess& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "API_ACCESS_UNSPECIFIED") { out = ::tokuly::dev::v1::ApiAccess::API_ACCESS_UNSPECIFIED; return; }
    if (name == "API_ACCESS_SCOPE") { out = ::tokuly::dev::v1::ApiAccess::API_ACCESS_SCOPE; return; }
    if (name == "API_ACCESS_ANY_TOKEN") { out = ::tokuly::dev::v1::ApiAccess::API_ACCESS_ANY_TOKEN; return; }
    if (name == "API_ACCESS_SESSION_ONLY") { out = ::tokuly::dev::v1::ApiAccess::API_ACCESS_SESSION_ONLY; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::dev::v1::ApiAccess>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::AppClientType value) {
  switch (value) {
    case ::tokuly::dev::v1::AppClientType::APP_CLIENT_TYPE_UNSPECIFIED: return ::tokuly::Json("APP_CLIENT_TYPE_UNSPECIFIED");
    case ::tokuly::dev::v1::AppClientType::APP_CLIENT_TYPE_CONFIDENTIAL: return ::tokuly::Json("APP_CLIENT_TYPE_CONFIDENTIAL");
    case ::tokuly::dev::v1::AppClientType::APP_CLIENT_TYPE_PUBLIC: return ::tokuly::Json("APP_CLIENT_TYPE_PUBLIC");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AppClientType& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "APP_CLIENT_TYPE_UNSPECIFIED") { out = ::tokuly::dev::v1::AppClientType::APP_CLIENT_TYPE_UNSPECIFIED; return; }
    if (name == "APP_CLIENT_TYPE_CONFIDENTIAL") { out = ::tokuly::dev::v1::AppClientType::APP_CLIENT_TYPE_CONFIDENTIAL; return; }
    if (name == "APP_CLIENT_TYPE_PUBLIC") { out = ::tokuly::dev::v1::AppClientType::APP_CLIENT_TYPE_PUBLIC; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::dev::v1::AppClientType>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::AppStatus value) {
  switch (value) {
    case ::tokuly::dev::v1::AppStatus::APP_STATUS_UNSPECIFIED: return ::tokuly::Json("APP_STATUS_UNSPECIFIED");
    case ::tokuly::dev::v1::AppStatus::APP_STATUS_ACTIVE: return ::tokuly::Json("APP_STATUS_ACTIVE");
    case ::tokuly::dev::v1::AppStatus::APP_STATUS_DISABLED: return ::tokuly::Json("APP_STATUS_DISABLED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AppStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "APP_STATUS_UNSPECIFIED") { out = ::tokuly::dev::v1::AppStatus::APP_STATUS_UNSPECIFIED; return; }
    if (name == "APP_STATUS_ACTIVE") { out = ::tokuly::dev::v1::AppStatus::APP_STATUS_ACTIVE; return; }
    if (name == "APP_STATUS_DISABLED") { out = ::tokuly::dev::v1::AppStatus::APP_STATUS_DISABLED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::dev::v1::AppStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::CredentialKind value) {
  switch (value) {
    case ::tokuly::dev::v1::CredentialKind::CREDENTIAL_KIND_UNSPECIFIED: return ::tokuly::Json("CREDENTIAL_KIND_UNSPECIFIED");
    case ::tokuly::dev::v1::CredentialKind::CREDENTIAL_KIND_SESSION: return ::tokuly::Json("CREDENTIAL_KIND_SESSION");
    case ::tokuly::dev::v1::CredentialKind::CREDENTIAL_KIND_PERSONAL_TOKEN: return ::tokuly::Json("CREDENTIAL_KIND_PERSONAL_TOKEN");
    case ::tokuly::dev::v1::CredentialKind::CREDENTIAL_KIND_APP: return ::tokuly::Json("CREDENTIAL_KIND_APP");
    case ::tokuly::dev::v1::CredentialKind::CREDENTIAL_KIND_BOT: return ::tokuly::Json("CREDENTIAL_KIND_BOT");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CredentialKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "CREDENTIAL_KIND_UNSPECIFIED") { out = ::tokuly::dev::v1::CredentialKind::CREDENTIAL_KIND_UNSPECIFIED; return; }
    if (name == "CREDENTIAL_KIND_SESSION") { out = ::tokuly::dev::v1::CredentialKind::CREDENTIAL_KIND_SESSION; return; }
    if (name == "CREDENTIAL_KIND_PERSONAL_TOKEN") { out = ::tokuly::dev::v1::CredentialKind::CREDENTIAL_KIND_PERSONAL_TOKEN; return; }
    if (name == "CREDENTIAL_KIND_APP") { out = ::tokuly::dev::v1::CredentialKind::CREDENTIAL_KIND_APP; return; }
    if (name == "CREDENTIAL_KIND_BOT") { out = ::tokuly::dev::v1::CredentialKind::CREDENTIAL_KIND_BOT; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::dev::v1::CredentialKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::DeliveryStatus value) {
  switch (value) {
    case ::tokuly::dev::v1::DeliveryStatus::DELIVERY_STATUS_UNSPECIFIED: return ::tokuly::Json("DELIVERY_STATUS_UNSPECIFIED");
    case ::tokuly::dev::v1::DeliveryStatus::DELIVERY_STATUS_PENDING: return ::tokuly::Json("DELIVERY_STATUS_PENDING");
    case ::tokuly::dev::v1::DeliveryStatus::DELIVERY_STATUS_SUCCEEDED: return ::tokuly::Json("DELIVERY_STATUS_SUCCEEDED");
    case ::tokuly::dev::v1::DeliveryStatus::DELIVERY_STATUS_RETRYING: return ::tokuly::Json("DELIVERY_STATUS_RETRYING");
    case ::tokuly::dev::v1::DeliveryStatus::DELIVERY_STATUS_FAILED: return ::tokuly::Json("DELIVERY_STATUS_FAILED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeliveryStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "DELIVERY_STATUS_UNSPECIFIED") { out = ::tokuly::dev::v1::DeliveryStatus::DELIVERY_STATUS_UNSPECIFIED; return; }
    if (name == "DELIVERY_STATUS_PENDING") { out = ::tokuly::dev::v1::DeliveryStatus::DELIVERY_STATUS_PENDING; return; }
    if (name == "DELIVERY_STATUS_SUCCEEDED") { out = ::tokuly::dev::v1::DeliveryStatus::DELIVERY_STATUS_SUCCEEDED; return; }
    if (name == "DELIVERY_STATUS_RETRYING") { out = ::tokuly::dev::v1::DeliveryStatus::DELIVERY_STATUS_RETRYING; return; }
    if (name == "DELIVERY_STATUS_FAILED") { out = ::tokuly::dev::v1::DeliveryStatus::DELIVERY_STATUS_FAILED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::dev::v1::DeliveryStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::MiniAppReviewState value) {
  switch (value) {
    case ::tokuly::dev::v1::MiniAppReviewState::MINI_APP_REVIEW_STATE_UNSPECIFIED: return ::tokuly::Json("MINI_APP_REVIEW_STATE_UNSPECIFIED");
    case ::tokuly::dev::v1::MiniAppReviewState::MINI_APP_REVIEW_STATE_DRAFT: return ::tokuly::Json("MINI_APP_REVIEW_STATE_DRAFT");
    case ::tokuly::dev::v1::MiniAppReviewState::MINI_APP_REVIEW_STATE_IN_REVIEW: return ::tokuly::Json("MINI_APP_REVIEW_STATE_IN_REVIEW");
    case ::tokuly::dev::v1::MiniAppReviewState::MINI_APP_REVIEW_STATE_APPROVED: return ::tokuly::Json("MINI_APP_REVIEW_STATE_APPROVED");
    case ::tokuly::dev::v1::MiniAppReviewState::MINI_APP_REVIEW_STATE_REJECTED: return ::tokuly::Json("MINI_APP_REVIEW_STATE_REJECTED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::MiniAppReviewState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "MINI_APP_REVIEW_STATE_UNSPECIFIED") { out = ::tokuly::dev::v1::MiniAppReviewState::MINI_APP_REVIEW_STATE_UNSPECIFIED; return; }
    if (name == "MINI_APP_REVIEW_STATE_DRAFT") { out = ::tokuly::dev::v1::MiniAppReviewState::MINI_APP_REVIEW_STATE_DRAFT; return; }
    if (name == "MINI_APP_REVIEW_STATE_IN_REVIEW") { out = ::tokuly::dev::v1::MiniAppReviewState::MINI_APP_REVIEW_STATE_IN_REVIEW; return; }
    if (name == "MINI_APP_REVIEW_STATE_APPROVED") { out = ::tokuly::dev::v1::MiniAppReviewState::MINI_APP_REVIEW_STATE_APPROVED; return; }
    if (name == "MINI_APP_REVIEW_STATE_REJECTED") { out = ::tokuly::dev::v1::MiniAppReviewState::MINI_APP_REVIEW_STATE_REJECTED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::dev::v1::MiniAppReviewState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::TokenExpiry value) {
  switch (value) {
    case ::tokuly::dev::v1::TokenExpiry::TOKEN_EXPIRY_UNSPECIFIED: return ::tokuly::Json("TOKEN_EXPIRY_UNSPECIFIED");
    case ::tokuly::dev::v1::TokenExpiry::TOKEN_EXPIRY_7_DAYS: return ::tokuly::Json("TOKEN_EXPIRY_7_DAYS");
    case ::tokuly::dev::v1::TokenExpiry::TOKEN_EXPIRY_30_DAYS: return ::tokuly::Json("TOKEN_EXPIRY_30_DAYS");
    case ::tokuly::dev::v1::TokenExpiry::TOKEN_EXPIRY_90_DAYS: return ::tokuly::Json("TOKEN_EXPIRY_90_DAYS");
    case ::tokuly::dev::v1::TokenExpiry::TOKEN_EXPIRY_1_YEAR: return ::tokuly::Json("TOKEN_EXPIRY_1_YEAR");
    case ::tokuly::dev::v1::TokenExpiry::TOKEN_EXPIRY_NEVER: return ::tokuly::Json("TOKEN_EXPIRY_NEVER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::TokenExpiry& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "TOKEN_EXPIRY_UNSPECIFIED") { out = ::tokuly::dev::v1::TokenExpiry::TOKEN_EXPIRY_UNSPECIFIED; return; }
    if (name == "TOKEN_EXPIRY_7_DAYS") { out = ::tokuly::dev::v1::TokenExpiry::TOKEN_EXPIRY_7_DAYS; return; }
    if (name == "TOKEN_EXPIRY_30_DAYS") { out = ::tokuly::dev::v1::TokenExpiry::TOKEN_EXPIRY_30_DAYS; return; }
    if (name == "TOKEN_EXPIRY_90_DAYS") { out = ::tokuly::dev::v1::TokenExpiry::TOKEN_EXPIRY_90_DAYS; return; }
    if (name == "TOKEN_EXPIRY_1_YEAR") { out = ::tokuly::dev::v1::TokenExpiry::TOKEN_EXPIRY_1_YEAR; return; }
    if (name == "TOKEN_EXPIRY_NEVER") { out = ::tokuly::dev::v1::TokenExpiry::TOKEN_EXPIRY_NEVER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::dev::v1::TokenExpiry>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::dev::v1::WebhookStatus value) {
  switch (value) {
    case ::tokuly::dev::v1::WebhookStatus::WEBHOOK_STATUS_UNSPECIFIED: return ::tokuly::Json("WEBHOOK_STATUS_UNSPECIFIED");
    case ::tokuly::dev::v1::WebhookStatus::WEBHOOK_STATUS_ACTIVE: return ::tokuly::Json("WEBHOOK_STATUS_ACTIVE");
    case ::tokuly::dev::v1::WebhookStatus::WEBHOOK_STATUS_PAUSED: return ::tokuly::Json("WEBHOOK_STATUS_PAUSED");
    case ::tokuly::dev::v1::WebhookStatus::WEBHOOK_STATUS_DISABLED: return ::tokuly::Json("WEBHOOK_STATUS_DISABLED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::WebhookStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "WEBHOOK_STATUS_UNSPECIFIED") { out = ::tokuly::dev::v1::WebhookStatus::WEBHOOK_STATUS_UNSPECIFIED; return; }
    if (name == "WEBHOOK_STATUS_ACTIVE") { out = ::tokuly::dev::v1::WebhookStatus::WEBHOOK_STATUS_ACTIVE; return; }
    if (name == "WEBHOOK_STATUS_PAUSED") { out = ::tokuly::dev::v1::WebhookStatus::WEBHOOK_STATUS_PAUSED; return; }
    if (name == "WEBHOOK_STATUS_DISABLED") { out = ::tokuly::dev::v1::WebhookStatus::WEBHOOK_STATUS_DISABLED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::dev::v1::WebhookStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::AcceptBotTransferRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.transfer_id.empty()) obj["transferId"] = toJsonValue(value.transfer_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AcceptBotTransferRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("transferId")) fromJsonValue(json["transferId"], out.transfer_id);
}
inline bool operator==(const ::tokuly::dev::v1::AcceptBotTransferRequest& a, const ::tokuly::dev::v1::AcceptBotTransferRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::AcceptBotTransferRequest& a, const ::tokuly::dev::v1::AcceptBotTransferRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::AcceptBotTransferResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.bot) obj["bot"] = toJsonValue(*value.bot);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AcceptBotTransferResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("bot")) fromJsonValue(json["bot"], out.bot);
}
inline bool operator==(const ::tokuly::dev::v1::AcceptBotTransferResponse& a, const ::tokuly::dev::v1::AcceptBotTransferResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::AcceptBotTransferResponse& a, const ::tokuly::dev::v1::AcceptBotTransferResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::AccessToken& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  if (!value.hint.empty()) obj["hint"] = toJsonValue(value.hint);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (value.last_used_at.seconds != 0 || value.last_used_at.nanos != 0) obj["lastUsedAt"] = toJsonValue(value.last_used_at);
  if (!value.last_used_ip.empty()) obj["lastUsedIp"] = toJsonValue(value.last_used_ip);
  if (value.expired != 0) obj["expired"] = toJsonValue(value.expired);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AccessToken& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
  if (json.contains("hint")) fromJsonValue(json["hint"], out.hint);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("lastUsedAt")) fromJsonValue(json["lastUsedAt"], out.last_used_at);
  if (json.contains("lastUsedIp")) fromJsonValue(json["lastUsedIp"], out.last_used_ip);
  if (json.contains("expired")) fromJsonValue(json["expired"], out.expired);
}
inline bool operator==(const ::tokuly::dev::v1::AccessToken& a, const ::tokuly::dev::v1::AccessToken& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::AccessToken& a, const ::tokuly::dev::v1::AccessToken& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ApiMethod& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.service.empty()) obj["service"] = toJsonValue(value.service);
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.request_type.empty()) obj["requestType"] = toJsonValue(value.request_type);
  if (!value.response_type.empty()) obj["responseType"] = toJsonValue(value.response_type);
  if (value.client_streaming != 0) obj["clientStreaming"] = toJsonValue(value.client_streaming);
  if (value.server_streaming != 0) obj["serverStreaming"] = toJsonValue(value.server_streaming);
  if (static_cast<int32_t>(value.access) != 0) obj["access"] = toJsonValue(value.access);
  if (!value.scope.empty()) obj["scope"] = toJsonValue(value.scope);
  if (!value.request_schema.empty()) obj["requestSchema"] = toJsonValue(value.request_schema);
  if (!value.response_schema.empty()) obj["responseSchema"] = toJsonValue(value.response_schema);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ApiMethod& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("service")) fromJsonValue(json["service"], out.service);
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("requestType")) fromJsonValue(json["requestType"], out.request_type);
  if (json.contains("responseType")) fromJsonValue(json["responseType"], out.response_type);
  if (json.contains("clientStreaming")) fromJsonValue(json["clientStreaming"], out.client_streaming);
  if (json.contains("serverStreaming")) fromJsonValue(json["serverStreaming"], out.server_streaming);
  if (json.contains("access")) fromJsonValue(json["access"], out.access);
  if (json.contains("scope")) fromJsonValue(json["scope"], out.scope);
  if (json.contains("requestSchema")) fromJsonValue(json["requestSchema"], out.request_schema);
  if (json.contains("responseSchema")) fromJsonValue(json["responseSchema"], out.response_schema);
}
inline bool operator==(const ::tokuly::dev::v1::ApiMethod& a, const ::tokuly::dev::v1::ApiMethod& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ApiMethod& a, const ::tokuly::dev::v1::ApiMethod& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ApiService& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.domain.empty()) obj["domain"] = toJsonValue(value.domain);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.methods.empty()) obj["methods"] = toJsonValue(value.methods);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ApiService& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("domain")) fromJsonValue(json["domain"], out.domain);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("methods")) fromJsonValue(json["methods"], out.methods);
}
inline bool operator==(const ::tokuly::dev::v1::ApiService& a, const ::tokuly::dev::v1::ApiService& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ApiService& a, const ::tokuly::dev::v1::ApiService& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::App& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.icon) obj["icon"] = toJsonValue(*value.icon);
  if (!value.homepage_url.empty()) obj["homepageUrl"] = toJsonValue(value.homepage_url);
  if (!value.privacy_policy_url.empty()) obj["privacyPolicyUrl"] = toJsonValue(value.privacy_policy_url);
  if (!value.redirect_uris.empty()) obj["redirectUris"] = toJsonValue(value.redirect_uris);
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  if (static_cast<int32_t>(value.client_type) != 0) obj["clientType"] = toJsonValue(value.client_type);
  if (!value.client_secret_hint.empty()) obj["clientSecretHint"] = toJsonValue(value.client_secret_hint);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (!value.disabled_reason.empty()) obj["disabledReason"] = toJsonValue(value.disabled_reason);
  if (value.user_count != 0) obj["userCount"] = toJsonValue(value.user_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  if (value.previous_secret_expires_at.seconds != 0 || value.previous_secret_expires_at.nanos != 0) obj["previousSecretExpiresAt"] = toJsonValue(value.previous_secret_expires_at);
  if (value.device_flow != 0) obj["deviceFlow"] = toJsonValue(value.device_flow);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::App& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("icon")) fromJsonValue(json["icon"], out.icon);
  if (json.contains("homepageUrl")) fromJsonValue(json["homepageUrl"], out.homepage_url);
  if (json.contains("privacyPolicyUrl")) fromJsonValue(json["privacyPolicyUrl"], out.privacy_policy_url);
  if (json.contains("redirectUris")) fromJsonValue(json["redirectUris"], out.redirect_uris);
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
  if (json.contains("clientType")) fromJsonValue(json["clientType"], out.client_type);
  if (json.contains("clientSecretHint")) fromJsonValue(json["clientSecretHint"], out.client_secret_hint);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("disabledReason")) fromJsonValue(json["disabledReason"], out.disabled_reason);
  if (json.contains("userCount")) fromJsonValue(json["userCount"], out.user_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
  if (json.contains("previousSecretExpiresAt")) fromJsonValue(json["previousSecretExpiresAt"], out.previous_secret_expires_at);
  if (json.contains("deviceFlow")) fromJsonValue(json["deviceFlow"], out.device_flow);
}
inline bool operator==(const ::tokuly::dev::v1::App& a, const ::tokuly::dev::v1::App& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::App& a, const ::tokuly::dev::v1::App& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::AppUser& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  if (value.authorized_at.seconds != 0 || value.authorized_at.nanos != 0) obj["authorizedAt"] = toJsonValue(value.authorized_at);
  if (value.last_used_at.seconds != 0 || value.last_used_at.nanos != 0) obj["lastUsedAt"] = toJsonValue(value.last_used_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AppUser& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
  if (json.contains("authorizedAt")) fromJsonValue(json["authorizedAt"], out.authorized_at);
  if (json.contains("lastUsedAt")) fromJsonValue(json["lastUsedAt"], out.last_used_at);
}
inline bool operator==(const ::tokuly::dev::v1::AppUser& a, const ::tokuly::dev::v1::AppUser& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::AppUser& a, const ::tokuly::dev::v1::AppUser& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ApproveAuthorizationRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.request) obj["request"] = toJsonValue(*value.request);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ApproveAuthorizationRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("request")) fromJsonValue(json["request"], out.request);
}
inline bool operator==(const ::tokuly::dev::v1::ApproveAuthorizationRequest& a, const ::tokuly::dev::v1::ApproveAuthorizationRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ApproveAuthorizationRequest& a, const ::tokuly::dev::v1::ApproveAuthorizationRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ApproveAuthorizationResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.redirect_url.empty()) obj["redirectUrl"] = toJsonValue(value.redirect_url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ApproveAuthorizationResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("redirectUrl")) fromJsonValue(json["redirectUrl"], out.redirect_url);
}
inline bool operator==(const ::tokuly::dev::v1::ApproveAuthorizationResponse& a, const ::tokuly::dev::v1::ApproveAuthorizationResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ApproveAuthorizationResponse& a, const ::tokuly::dev::v1::ApproveAuthorizationResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ApproveDeviceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_code.empty()) obj["userCode"] = toJsonValue(value.user_code);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ApproveDeviceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userCode")) fromJsonValue(json["userCode"], out.user_code);
}
inline bool operator==(const ::tokuly::dev::v1::ApproveDeviceRequest& a, const ::tokuly::dev::v1::ApproveDeviceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ApproveDeviceRequest& a, const ::tokuly::dev::v1::ApproveDeviceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ApproveDeviceResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ApproveDeviceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::ApproveDeviceResponse& a, const ::tokuly::dev::v1::ApproveDeviceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ApproveDeviceResponse& a, const ::tokuly::dev::v1::ApproveDeviceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::AuthorizationRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.client_id.empty()) obj["clientId"] = toJsonValue(value.client_id);
  if (!value.redirect_uri.empty()) obj["redirectUri"] = toJsonValue(value.redirect_uri);
  if (!value.response_type.empty()) obj["responseType"] = toJsonValue(value.response_type);
  if (!value.scope.empty()) obj["scope"] = toJsonValue(value.scope);
  if (!value.state.empty()) obj["state"] = toJsonValue(value.state);
  if (!value.code_challenge.empty()) obj["codeChallenge"] = toJsonValue(value.code_challenge);
  if (!value.code_challenge_method.empty()) obj["codeChallengeMethod"] = toJsonValue(value.code_challenge_method);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AuthorizationRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("clientId")) fromJsonValue(json["clientId"], out.client_id);
  if (json.contains("redirectUri")) fromJsonValue(json["redirectUri"], out.redirect_uri);
  if (json.contains("responseType")) fromJsonValue(json["responseType"], out.response_type);
  if (json.contains("scope")) fromJsonValue(json["scope"], out.scope);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("codeChallenge")) fromJsonValue(json["codeChallenge"], out.code_challenge);
  if (json.contains("codeChallengeMethod")) fromJsonValue(json["codeChallengeMethod"], out.code_challenge_method);
}
inline bool operator==(const ::tokuly::dev::v1::AuthorizationRequest& a, const ::tokuly::dev::v1::AuthorizationRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::AuthorizationRequest& a, const ::tokuly::dev::v1::AuthorizationRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::AuthorizedApp& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.app) obj["app"] = toJsonValue(*value.app);
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  if (value.authorized_at.seconds != 0 || value.authorized_at.nanos != 0) obj["authorizedAt"] = toJsonValue(value.authorized_at);
  if (value.last_used_at.seconds != 0 || value.last_used_at.nanos != 0) obj["lastUsedAt"] = toJsonValue(value.last_used_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::AuthorizedApp& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("app")) fromJsonValue(json["app"], out.app);
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
  if (json.contains("authorizedAt")) fromJsonValue(json["authorizedAt"], out.authorized_at);
  if (json.contains("lastUsedAt")) fromJsonValue(json["lastUsedAt"], out.last_used_at);
}
inline bool operator==(const ::tokuly::dev::v1::AuthorizedApp& a, const ::tokuly::dev::v1::AuthorizedApp& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::AuthorizedApp& a, const ::tokuly::dev::v1::AuthorizedApp& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::Bot& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.bio.empty()) obj["bio"] = toJsonValue(value.bio);
  if (value.disabled != 0) obj["disabled"] = toJsonValue(value.disabled);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.token_count != 0) obj["tokenCount"] = toJsonValue(value.token_count);
  if (value.last_used_at.seconds != 0 || value.last_used_at.nanos != 0) obj["lastUsedAt"] = toJsonValue(value.last_used_at);
  if (value.owner) obj["owner"] = toJsonValue(*value.owner);
  if (value.suspended != 0) obj["suspended"] = toJsonValue(value.suspended);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::Bot& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("bio")) fromJsonValue(json["bio"], out.bio);
  if (json.contains("disabled")) fromJsonValue(json["disabled"], out.disabled);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("tokenCount")) fromJsonValue(json["tokenCount"], out.token_count);
  if (json.contains("lastUsedAt")) fromJsonValue(json["lastUsedAt"], out.last_used_at);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("suspended")) fromJsonValue(json["suspended"], out.suspended);
}
inline bool operator==(const ::tokuly::dev::v1::Bot& a, const ::tokuly::dev::v1::Bot& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::Bot& a, const ::tokuly::dev::v1::Bot& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::BotTransfer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.bot) obj["bot"] = toJsonValue(*value.bot);
  if (value.from) obj["from"] = toJsonValue(*value.from);
  if (value.to) obj["to"] = toJsonValue(*value.to);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::BotTransfer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("bot")) fromJsonValue(json["bot"], out.bot);
  if (json.contains("from")) fromJsonValue(json["from"], out.from);
  if (json.contains("to")) fromJsonValue(json["to"], out.to);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
}
inline bool operator==(const ::tokuly::dev::v1::BotTransfer& a, const ::tokuly::dev::v1::BotTransfer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::BotTransfer& a, const ::tokuly::dev::v1::BotTransfer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CancelBotTransferRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.transfer_id.empty()) obj["transferId"] = toJsonValue(value.transfer_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CancelBotTransferRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("transferId")) fromJsonValue(json["transferId"], out.transfer_id);
}
inline bool operator==(const ::tokuly::dev::v1::CancelBotTransferRequest& a, const ::tokuly::dev::v1::CancelBotTransferRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::CancelBotTransferRequest& a, const ::tokuly::dev::v1::CancelBotTransferRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CancelBotTransferResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CancelBotTransferResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::CancelBotTransferResponse& a, const ::tokuly::dev::v1::CancelBotTransferResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::CancelBotTransferResponse& a, const ::tokuly::dev::v1::CancelBotTransferResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CheckMiniAppFriendsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CheckMiniAppFriendsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::dev::v1::CheckMiniAppFriendsRequest& a, const ::tokuly::dev::v1::CheckMiniAppFriendsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::CheckMiniAppFriendsRequest& a, const ::tokuly::dev::v1::CheckMiniAppFriendsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CheckMiniAppFriendsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.unshareable_user_ids.empty()) obj["unshareableUserIds"] = toJsonValue(value.unshareable_user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CheckMiniAppFriendsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("unshareableUserIds")) fromJsonValue(json["unshareableUserIds"], out.unshareable_user_ids);
}
inline bool operator==(const ::tokuly::dev::v1::CheckMiniAppFriendsResponse& a, const ::tokuly::dev::v1::CheckMiniAppFriendsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::CheckMiniAppFriendsResponse& a, const ::tokuly::dev::v1::CheckMiniAppFriendsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::Consent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.app) obj["app"] = toJsonValue(*value.app);
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  if (value.already_granted != 0) obj["alreadyGranted"] = toJsonValue(value.already_granted);
  if (!value.redirect_host.empty()) obj["redirectHost"] = toJsonValue(value.redirect_host);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::Consent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("app")) fromJsonValue(json["app"], out.app);
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
  if (json.contains("alreadyGranted")) fromJsonValue(json["alreadyGranted"], out.already_granted);
  if (json.contains("redirectHost")) fromJsonValue(json["redirectHost"], out.redirect_host);
}
inline bool operator==(const ::tokuly::dev::v1::Consent& a, const ::tokuly::dev::v1::Consent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::Consent& a, const ::tokuly::dev::v1::Consent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateAppRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.homepage_url.empty()) obj["homepageUrl"] = toJsonValue(value.homepage_url);
  if (!value.privacy_policy_url.empty()) obj["privacyPolicyUrl"] = toJsonValue(value.privacy_policy_url);
  if (!value.redirect_uris.empty()) obj["redirectUris"] = toJsonValue(value.redirect_uris);
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  if (static_cast<int32_t>(value.client_type) != 0) obj["clientType"] = toJsonValue(value.client_type);
  if (!value.icon_asset_id.empty()) obj["iconAssetId"] = toJsonValue(value.icon_asset_id);
  if (value.device_flow != 0) obj["deviceFlow"] = toJsonValue(value.device_flow);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateAppRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("homepageUrl")) fromJsonValue(json["homepageUrl"], out.homepage_url);
  if (json.contains("privacyPolicyUrl")) fromJsonValue(json["privacyPolicyUrl"], out.privacy_policy_url);
  if (json.contains("redirectUris")) fromJsonValue(json["redirectUris"], out.redirect_uris);
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
  if (json.contains("clientType")) fromJsonValue(json["clientType"], out.client_type);
  if (json.contains("iconAssetId")) fromJsonValue(json["iconAssetId"], out.icon_asset_id);
  if (json.contains("deviceFlow")) fromJsonValue(json["deviceFlow"], out.device_flow);
}
inline bool operator==(const ::tokuly::dev::v1::CreateAppRequest& a, const ::tokuly::dev::v1::CreateAppRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::CreateAppRequest& a, const ::tokuly::dev::v1::CreateAppRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateAppResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.app) obj["app"] = toJsonValue(*value.app);
  if (!value.client_secret.empty()) obj["clientSecret"] = toJsonValue(value.client_secret);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateAppResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("app")) fromJsonValue(json["app"], out.app);
  if (json.contains("clientSecret")) fromJsonValue(json["clientSecret"], out.client_secret);
}
inline bool operator==(const ::tokuly::dev::v1::CreateAppResponse& a, const ::tokuly::dev::v1::CreateAppResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::CreateAppResponse& a, const ::tokuly::dev::v1::CreateAppResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateBotRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.handle.empty()) obj["handle"] = toJsonValue(value.handle);
  if (!value.display_name.empty()) obj["displayName"] = toJsonValue(value.display_name);
  if (!value.bio.empty()) obj["bio"] = toJsonValue(value.bio);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateBotRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
  if (json.contains("displayName")) fromJsonValue(json["displayName"], out.display_name);
  if (json.contains("bio")) fromJsonValue(json["bio"], out.bio);
}
inline bool operator==(const ::tokuly::dev::v1::CreateBotRequest& a, const ::tokuly::dev::v1::CreateBotRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::CreateBotRequest& a, const ::tokuly::dev::v1::CreateBotRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateBotResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.bot) obj["bot"] = toJsonValue(*value.bot);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateBotResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("bot")) fromJsonValue(json["bot"], out.bot);
}
inline bool operator==(const ::tokuly::dev::v1::CreateBotResponse& a, const ::tokuly::dev::v1::CreateBotResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::CreateBotResponse& a, const ::tokuly::dev::v1::CreateBotResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateBotTokenRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.bot_id.empty()) obj["botId"] = toJsonValue(value.bot_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  if (static_cast<int32_t>(value.expiry) != 0) obj["expiry"] = toJsonValue(value.expiry);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateBotTokenRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("botId")) fromJsonValue(json["botId"], out.bot_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
  if (json.contains("expiry")) fromJsonValue(json["expiry"], out.expiry);
}
inline bool operator==(const ::tokuly::dev::v1::CreateBotTokenRequest& a, const ::tokuly::dev::v1::CreateBotTokenRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::CreateBotTokenRequest& a, const ::tokuly::dev::v1::CreateBotTokenRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateBotTokenResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.token) obj["token"] = toJsonValue(*value.token);
  if (!value.secret.empty()) obj["secret"] = toJsonValue(value.secret);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateBotTokenResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("token")) fromJsonValue(json["token"], out.token);
  if (json.contains("secret")) fromJsonValue(json["secret"], out.secret);
}
inline bool operator==(const ::tokuly::dev::v1::CreateBotTokenResponse& a, const ::tokuly::dev::v1::CreateBotTokenResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::CreateBotTokenResponse& a, const ::tokuly::dev::v1::CreateBotTokenResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateTokenRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  if (static_cast<int32_t>(value.expiry) != 0) obj["expiry"] = toJsonValue(value.expiry);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateTokenRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
  if (json.contains("expiry")) fromJsonValue(json["expiry"], out.expiry);
}
inline bool operator==(const ::tokuly::dev::v1::CreateTokenRequest& a, const ::tokuly::dev::v1::CreateTokenRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::CreateTokenRequest& a, const ::tokuly::dev::v1::CreateTokenRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateTokenResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.token) obj["token"] = toJsonValue(*value.token);
  if (!value.secret.empty()) obj["secret"] = toJsonValue(value.secret);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateTokenResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("token")) fromJsonValue(json["token"], out.token);
  if (json.contains("secret")) fromJsonValue(json["secret"], out.secret);
}
inline bool operator==(const ::tokuly::dev::v1::CreateTokenResponse& a, const ::tokuly::dev::v1::CreateTokenResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::CreateTokenResponse& a, const ::tokuly::dev::v1::CreateTokenResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateWebhookRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.event_types.empty()) obj["eventTypes"] = toJsonValue(value.event_types);
  if (!value.bot_id.empty()) obj["botId"] = toJsonValue(value.bot_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateWebhookRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("eventTypes")) fromJsonValue(json["eventTypes"], out.event_types);
  if (json.contains("botId")) fromJsonValue(json["botId"], out.bot_id);
}
inline bool operator==(const ::tokuly::dev::v1::CreateWebhookRequest& a, const ::tokuly::dev::v1::CreateWebhookRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::CreateWebhookRequest& a, const ::tokuly::dev::v1::CreateWebhookRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::CreateWebhookResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.webhook) obj["webhook"] = toJsonValue(*value.webhook);
  if (!value.secret.empty()) obj["secret"] = toJsonValue(value.secret);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::CreateWebhookResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("webhook")) fromJsonValue(json["webhook"], out.webhook);
  if (json.contains("secret")) fromJsonValue(json["secret"], out.secret);
}
inline bool operator==(const ::tokuly::dev::v1::CreateWebhookResponse& a, const ::tokuly::dev::v1::CreateWebhookResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::CreateWebhookResponse& a, const ::tokuly::dev::v1::CreateWebhookResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteAppRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteAppRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
}
inline bool operator==(const ::tokuly::dev::v1::DeleteAppRequest& a, const ::tokuly::dev::v1::DeleteAppRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::DeleteAppRequest& a, const ::tokuly::dev::v1::DeleteAppRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteAppResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteAppResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::DeleteAppResponse& a, const ::tokuly::dev::v1::DeleteAppResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::DeleteAppResponse& a, const ::tokuly::dev::v1::DeleteAppResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteBotRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.bot_id.empty()) obj["botId"] = toJsonValue(value.bot_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteBotRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("botId")) fromJsonValue(json["botId"], out.bot_id);
}
inline bool operator==(const ::tokuly::dev::v1::DeleteBotRequest& a, const ::tokuly::dev::v1::DeleteBotRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::DeleteBotRequest& a, const ::tokuly::dev::v1::DeleteBotRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteBotResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteBotResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::DeleteBotResponse& a, const ::tokuly::dev::v1::DeleteBotResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::DeleteBotResponse& a, const ::tokuly::dev::v1::DeleteBotResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteMiniAppRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteMiniAppRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
}
inline bool operator==(const ::tokuly::dev::v1::DeleteMiniAppRequest& a, const ::tokuly::dev::v1::DeleteMiniAppRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::DeleteMiniAppRequest& a, const ::tokuly::dev::v1::DeleteMiniAppRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteMiniAppResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteMiniAppResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::DeleteMiniAppResponse& a, const ::tokuly::dev::v1::DeleteMiniAppResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::DeleteMiniAppResponse& a, const ::tokuly::dev::v1::DeleteMiniAppResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteWebhookRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.webhook_id.empty()) obj["webhookId"] = toJsonValue(value.webhook_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteWebhookRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("webhookId")) fromJsonValue(json["webhookId"], out.webhook_id);
}
inline bool operator==(const ::tokuly::dev::v1::DeleteWebhookRequest& a, const ::tokuly::dev::v1::DeleteWebhookRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::DeleteWebhookRequest& a, const ::tokuly::dev::v1::DeleteWebhookRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeleteWebhookResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeleteWebhookResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::DeleteWebhookResponse& a, const ::tokuly::dev::v1::DeleteWebhookResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::DeleteWebhookResponse& a, const ::tokuly::dev::v1::DeleteWebhookResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::Delivery& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.webhook_id.empty()) obj["webhookId"] = toJsonValue(value.webhook_id);
  if (!value.event_id.empty()) obj["eventId"] = toJsonValue(value.event_id);
  if (!value.event_type.empty()) obj["eventType"] = toJsonValue(value.event_type);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.attempt_count != 0) obj["attemptCount"] = toJsonValue(value.attempt_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.next_attempt_at.seconds != 0 || value.next_attempt_at.nanos != 0) obj["nextAttemptAt"] = toJsonValue(value.next_attempt_at);
  if (value.completed_at.seconds != 0 || value.completed_at.nanos != 0) obj["completedAt"] = toJsonValue(value.completed_at);
  if (!value.replay_of.empty()) obj["replayOf"] = toJsonValue(value.replay_of);
  if (!value.attempts.empty()) obj["attempts"] = toJsonValue(value.attempts);
  if (!value.payload.empty()) obj["payload"] = toJsonValue(value.payload);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::Delivery& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("webhookId")) fromJsonValue(json["webhookId"], out.webhook_id);
  if (json.contains("eventId")) fromJsonValue(json["eventId"], out.event_id);
  if (json.contains("eventType")) fromJsonValue(json["eventType"], out.event_type);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("attemptCount")) fromJsonValue(json["attemptCount"], out.attempt_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("nextAttemptAt")) fromJsonValue(json["nextAttemptAt"], out.next_attempt_at);
  if (json.contains("completedAt")) fromJsonValue(json["completedAt"], out.completed_at);
  if (json.contains("replayOf")) fromJsonValue(json["replayOf"], out.replay_of);
  if (json.contains("attempts")) fromJsonValue(json["attempts"], out.attempts);
  if (json.contains("payload")) fromJsonValue(json["payload"], out.payload);
}
inline bool operator==(const ::tokuly::dev::v1::Delivery& a, const ::tokuly::dev::v1::Delivery& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::Delivery& a, const ::tokuly::dev::v1::Delivery& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DeliveryAttempt& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.at.seconds != 0 || value.at.nanos != 0) obj["at"] = toJsonValue(value.at);
  if (value.status_code != 0) obj["statusCode"] = toJsonValue(value.status_code);
  if (value.latency_ms != 0) obj["latencyMs"] = toJsonValue(value.latency_ms);
  if (!value.response_snippet.empty()) obj["responseSnippet"] = toJsonValue(value.response_snippet);
  if (!value.error.empty()) obj["error"] = toJsonValue(value.error);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DeliveryAttempt& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("at")) fromJsonValue(json["at"], out.at);
  if (json.contains("statusCode")) fromJsonValue(json["statusCode"], out.status_code);
  if (json.contains("latencyMs")) fromJsonValue(json["latencyMs"], out.latency_ms);
  if (json.contains("responseSnippet")) fromJsonValue(json["responseSnippet"], out.response_snippet);
  if (json.contains("error")) fromJsonValue(json["error"], out.error);
}
inline bool operator==(const ::tokuly::dev::v1::DeliveryAttempt& a, const ::tokuly::dev::v1::DeliveryAttempt& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::DeliveryAttempt& a, const ::tokuly::dev::v1::DeliveryAttempt& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DenyAuthorizationRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.request) obj["request"] = toJsonValue(*value.request);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DenyAuthorizationRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("request")) fromJsonValue(json["request"], out.request);
}
inline bool operator==(const ::tokuly::dev::v1::DenyAuthorizationRequest& a, const ::tokuly::dev::v1::DenyAuthorizationRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::DenyAuthorizationRequest& a, const ::tokuly::dev::v1::DenyAuthorizationRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DenyAuthorizationResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.redirect_url.empty()) obj["redirectUrl"] = toJsonValue(value.redirect_url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DenyAuthorizationResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("redirectUrl")) fromJsonValue(json["redirectUrl"], out.redirect_url);
}
inline bool operator==(const ::tokuly::dev::v1::DenyAuthorizationResponse& a, const ::tokuly::dev::v1::DenyAuthorizationResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::DenyAuthorizationResponse& a, const ::tokuly::dev::v1::DenyAuthorizationResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DenyDeviceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_code.empty()) obj["userCode"] = toJsonValue(value.user_code);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DenyDeviceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userCode")) fromJsonValue(json["userCode"], out.user_code);
}
inline bool operator==(const ::tokuly::dev::v1::DenyDeviceRequest& a, const ::tokuly::dev::v1::DenyDeviceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::DenyDeviceRequest& a, const ::tokuly::dev::v1::DenyDeviceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::DenyDeviceResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::DenyDeviceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::DenyDeviceResponse& a, const ::tokuly::dev::v1::DenyDeviceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::DenyDeviceResponse& a, const ::tokuly::dev::v1::DenyDeviceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetAppRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetAppRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
}
inline bool operator==(const ::tokuly::dev::v1::GetAppRequest& a, const ::tokuly::dev::v1::GetAppRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetAppRequest& a, const ::tokuly::dev::v1::GetAppRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetAppResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.app) obj["app"] = toJsonValue(*value.app);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetAppResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("app")) fromJsonValue(json["app"], out.app);
}
inline bool operator==(const ::tokuly::dev::v1::GetAppResponse& a, const ::tokuly::dev::v1::GetAppResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetAppResponse& a, const ::tokuly::dev::v1::GetAppResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetBotRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.bot_id.empty()) obj["botId"] = toJsonValue(value.bot_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetBotRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("botId")) fromJsonValue(json["botId"], out.bot_id);
}
inline bool operator==(const ::tokuly::dev::v1::GetBotRequest& a, const ::tokuly::dev::v1::GetBotRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetBotRequest& a, const ::tokuly::dev::v1::GetBotRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetBotResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.bot) obj["bot"] = toJsonValue(*value.bot);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetBotResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("bot")) fromJsonValue(json["bot"], out.bot);
}
inline bool operator==(const ::tokuly::dev::v1::GetBotResponse& a, const ::tokuly::dev::v1::GetBotResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetBotResponse& a, const ::tokuly::dev::v1::GetBotResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetConsentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.request) obj["request"] = toJsonValue(*value.request);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetConsentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("request")) fromJsonValue(json["request"], out.request);
}
inline bool operator==(const ::tokuly::dev::v1::GetConsentRequest& a, const ::tokuly::dev::v1::GetConsentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetConsentRequest& a, const ::tokuly::dev::v1::GetConsentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetConsentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::dev::v1::GetConsentResponse::Oneof_result_consent>(&value.result)) {
    if (alt->value) obj["consent"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::dev::v1::GetConsentResponse::Oneof_result_redirect_url>(&value.result)) {
    obj["redirectUrl"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetConsentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("consent")) {
    auto tmp = std::make_unique<::tokuly::dev::v1::Consent>();
    fromJsonValue(json["consent"], *tmp);
    out.result = ::tokuly::dev::v1::GetConsentResponse::Oneof_result_consent{std::move(tmp)};
  }
  if (json.contains("redirectUrl")) {
    ::tokuly::dev::v1::GetConsentResponse::Oneof_result_redirect_url alt;
    fromJsonValue(json["redirectUrl"], alt.value);
    out.result = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::dev::v1::GetConsentResponse& a, const ::tokuly::dev::v1::GetConsentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetConsentResponse& a, const ::tokuly::dev::v1::GetConsentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetCurrentTokenRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetCurrentTokenRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::GetCurrentTokenRequest& a, const ::tokuly::dev::v1::GetCurrentTokenRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetCurrentTokenRequest& a, const ::tokuly::dev::v1::GetCurrentTokenRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetCurrentTokenResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (value.app) obj["app"] = toJsonValue(*value.app);
  if (value.rate_limit_per_minute != 0) obj["rateLimitPerMinute"] = toJsonValue(value.rate_limit_per_minute);
  if (!value.credential_id.empty()) obj["credentialId"] = toJsonValue(value.credential_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetCurrentTokenResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("app")) fromJsonValue(json["app"], out.app);
  if (json.contains("rateLimitPerMinute")) fromJsonValue(json["rateLimitPerMinute"], out.rate_limit_per_minute);
  if (json.contains("credentialId")) fromJsonValue(json["credentialId"], out.credential_id);
}
inline bool operator==(const ::tokuly::dev::v1::GetCurrentTokenResponse& a, const ::tokuly::dev::v1::GetCurrentTokenResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetCurrentTokenResponse& a, const ::tokuly::dev::v1::GetCurrentTokenResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetDeliveryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.delivery_id.empty()) obj["deliveryId"] = toJsonValue(value.delivery_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetDeliveryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("deliveryId")) fromJsonValue(json["deliveryId"], out.delivery_id);
}
inline bool operator==(const ::tokuly::dev::v1::GetDeliveryRequest& a, const ::tokuly::dev::v1::GetDeliveryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetDeliveryRequest& a, const ::tokuly::dev::v1::GetDeliveryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetDeliveryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.delivery) obj["delivery"] = toJsonValue(*value.delivery);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetDeliveryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("delivery")) fromJsonValue(json["delivery"], out.delivery);
}
inline bool operator==(const ::tokuly::dev::v1::GetDeliveryResponse& a, const ::tokuly::dev::v1::GetDeliveryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetDeliveryResponse& a, const ::tokuly::dev::v1::GetDeliveryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetDeviceConsentRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_code.empty()) obj["userCode"] = toJsonValue(value.user_code);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetDeviceConsentRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userCode")) fromJsonValue(json["userCode"], out.user_code);
}
inline bool operator==(const ::tokuly::dev::v1::GetDeviceConsentRequest& a, const ::tokuly::dev::v1::GetDeviceConsentRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetDeviceConsentRequest& a, const ::tokuly::dev::v1::GetDeviceConsentRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetDeviceConsentResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.consent) obj["consent"] = toJsonValue(*value.consent);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetDeviceConsentResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("consent")) fromJsonValue(json["consent"], out.consent);
}
inline bool operator==(const ::tokuly::dev::v1::GetDeviceConsentResponse& a, const ::tokuly::dev::v1::GetDeviceConsentResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetDeviceConsentResponse& a, const ::tokuly::dev::v1::GetDeviceConsentResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMethodRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMethodRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
}
inline bool operator==(const ::tokuly::dev::v1::GetMethodRequest& a, const ::tokuly::dev::v1::GetMethodRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetMethodRequest& a, const ::tokuly::dev::v1::GetMethodRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMethodResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.method) obj["method"] = toJsonValue(*value.method);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMethodResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("method")) fromJsonValue(json["method"], out.method);
}
inline bool operator==(const ::tokuly::dev::v1::GetMethodResponse& a, const ::tokuly::dev::v1::GetMethodResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetMethodResponse& a, const ::tokuly::dev::v1::GetMethodResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMiniAppPeopleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMiniAppPeopleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::dev::v1::GetMiniAppPeopleRequest& a, const ::tokuly::dev::v1::GetMiniAppPeopleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetMiniAppPeopleRequest& a, const ::tokuly::dev::v1::GetMiniAppPeopleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMiniAppPeopleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.people.empty()) obj["people"] = toJsonValue(value.people);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMiniAppPeopleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("people")) fromJsonValue(json["people"], out.people);
}
inline bool operator==(const ::tokuly::dev::v1::GetMiniAppPeopleResponse& a, const ::tokuly::dev::v1::GetMiniAppPeopleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetMiniAppPeopleResponse& a, const ::tokuly::dev::v1::GetMiniAppPeopleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMiniAppRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMiniAppRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
}
inline bool operator==(const ::tokuly::dev::v1::GetMiniAppRequest& a, const ::tokuly::dev::v1::GetMiniAppRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetMiniAppRequest& a, const ::tokuly::dev::v1::GetMiniAppRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMiniAppResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.mini_app) obj["miniApp"] = toJsonValue(*value.mini_app);
  if (!value.granted_scopes.empty()) obj["grantedScopes"] = toJsonValue(value.granted_scopes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMiniAppResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("miniApp")) fromJsonValue(json["miniApp"], out.mini_app);
  if (json.contains("grantedScopes")) fromJsonValue(json["grantedScopes"], out.granted_scopes);
}
inline bool operator==(const ::tokuly::dev::v1::GetMiniAppResponse& a, const ::tokuly::dev::v1::GetMiniAppResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetMiniAppResponse& a, const ::tokuly::dev::v1::GetMiniAppResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMiniAppReviewRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMiniAppReviewRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
}
inline bool operator==(const ::tokuly::dev::v1::GetMiniAppReviewRequest& a, const ::tokuly::dev::v1::GetMiniAppReviewRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetMiniAppReviewRequest& a, const ::tokuly::dev::v1::GetMiniAppReviewRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetMiniAppReviewResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.review) obj["review"] = toJsonValue(*value.review);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetMiniAppReviewResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("review")) fromJsonValue(json["review"], out.review);
}
inline bool operator==(const ::tokuly::dev::v1::GetMiniAppReviewResponse& a, const ::tokuly::dev::v1::GetMiniAppReviewResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetMiniAppReviewResponse& a, const ::tokuly::dev::v1::GetMiniAppReviewResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetPublicAppRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetPublicAppRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
}
inline bool operator==(const ::tokuly::dev::v1::GetPublicAppRequest& a, const ::tokuly::dev::v1::GetPublicAppRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetPublicAppRequest& a, const ::tokuly::dev::v1::GetPublicAppRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetPublicAppResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.app) obj["app"] = toJsonValue(*value.app);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetPublicAppResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("app")) fromJsonValue(json["app"], out.app);
}
inline bool operator==(const ::tokuly::dev::v1::GetPublicAppResponse& a, const ::tokuly::dev::v1::GetPublicAppResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetPublicAppResponse& a, const ::tokuly::dev::v1::GetPublicAppResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetUsageRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.days != 0) obj["days"] = toJsonValue(value.days);
  if (auto* alt = std::get_if<::tokuly::dev::v1::GetUsageRequest::Oneof_subject_token_id>(&value.subject)) {
    obj["tokenId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::dev::v1::GetUsageRequest::Oneof_subject_app_id>(&value.subject)) {
    obj["appId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::dev::v1::GetUsageRequest::Oneof_subject_bot_id>(&value.subject)) {
    obj["botId"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetUsageRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("days")) fromJsonValue(json["days"], out.days);
  if (json.contains("tokenId")) {
    ::tokuly::dev::v1::GetUsageRequest::Oneof_subject_token_id alt;
    fromJsonValue(json["tokenId"], alt.value);
    out.subject = std::move(alt);
  }
  if (json.contains("appId")) {
    ::tokuly::dev::v1::GetUsageRequest::Oneof_subject_app_id alt;
    fromJsonValue(json["appId"], alt.value);
    out.subject = std::move(alt);
  }
  if (json.contains("botId")) {
    ::tokuly::dev::v1::GetUsageRequest::Oneof_subject_bot_id alt;
    fromJsonValue(json["botId"], alt.value);
    out.subject = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::dev::v1::GetUsageRequest& a, const ::tokuly::dev::v1::GetUsageRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetUsageRequest& a, const ::tokuly::dev::v1::GetUsageRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetUsageResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.requests != 0) obj["requests"] = toJsonValue(value.requests);
  if (value.errors != 0) obj["errors"] = toJsonValue(value.errors);
  if (!value.days.empty()) obj["days"] = toJsonValue(value.days);
  if (!value.methods.empty()) obj["methods"] = toJsonValue(value.methods);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetUsageResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("requests")) fromJsonValue(json["requests"], out.requests);
  if (json.contains("errors")) fromJsonValue(json["errors"], out.errors);
  if (json.contains("days")) fromJsonValue(json["days"], out.days);
  if (json.contains("methods")) fromJsonValue(json["methods"], out.methods);
}
inline bool operator==(const ::tokuly::dev::v1::GetUsageResponse& a, const ::tokuly::dev::v1::GetUsageResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetUsageResponse& a, const ::tokuly::dev::v1::GetUsageResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetWebhookRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.webhook_id.empty()) obj["webhookId"] = toJsonValue(value.webhook_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetWebhookRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("webhookId")) fromJsonValue(json["webhookId"], out.webhook_id);
}
inline bool operator==(const ::tokuly::dev::v1::GetWebhookRequest& a, const ::tokuly::dev::v1::GetWebhookRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetWebhookRequest& a, const ::tokuly::dev::v1::GetWebhookRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GetWebhookResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.webhook) obj["webhook"] = toJsonValue(*value.webhook);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GetWebhookResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("webhook")) fromJsonValue(json["webhook"], out.webhook);
}
inline bool operator==(const ::tokuly::dev::v1::GetWebhookResponse& a, const ::tokuly::dev::v1::GetWebhookResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GetWebhookResponse& a, const ::tokuly::dev::v1::GetWebhookResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GrantMiniAppRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GrantMiniAppRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
}
inline bool operator==(const ::tokuly::dev::v1::GrantMiniAppRequest& a, const ::tokuly::dev::v1::GrantMiniAppRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GrantMiniAppRequest& a, const ::tokuly::dev::v1::GrantMiniAppRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::GrantMiniAppResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.granted_scopes.empty()) obj["grantedScopes"] = toJsonValue(value.granted_scopes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::GrantMiniAppResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("grantedScopes")) fromJsonValue(json["grantedScopes"], out.granted_scopes);
}
inline bool operator==(const ::tokuly::dev::v1::GrantMiniAppResponse& a, const ::tokuly::dev::v1::GrantMiniAppResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::GrantMiniAppResponse& a, const ::tokuly::dev::v1::GrantMiniAppResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListAppUsersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListAppUsersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::dev::v1::ListAppUsersRequest& a, const ::tokuly::dev::v1::ListAppUsersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListAppUsersRequest& a, const ::tokuly::dev::v1::ListAppUsersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListAppUsersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.users.empty()) obj["users"] = toJsonValue(value.users);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListAppUsersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("users")) fromJsonValue(json["users"], out.users);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::dev::v1::ListAppUsersResponse& a, const ::tokuly::dev::v1::ListAppUsersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListAppUsersResponse& a, const ::tokuly::dev::v1::ListAppUsersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListAppsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListAppsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::dev::v1::ListAppsRequest& a, const ::tokuly::dev::v1::ListAppsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListAppsRequest& a, const ::tokuly::dev::v1::ListAppsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListAppsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.apps.empty()) obj["apps"] = toJsonValue(value.apps);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListAppsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("apps")) fromJsonValue(json["apps"], out.apps);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::dev::v1::ListAppsResponse& a, const ::tokuly::dev::v1::ListAppsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListAppsResponse& a, const ::tokuly::dev::v1::ListAppsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListAuthorizedAppsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListAuthorizedAppsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::dev::v1::ListAuthorizedAppsRequest& a, const ::tokuly::dev::v1::ListAuthorizedAppsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListAuthorizedAppsRequest& a, const ::tokuly::dev::v1::ListAuthorizedAppsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListAuthorizedAppsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.apps.empty()) obj["apps"] = toJsonValue(value.apps);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListAuthorizedAppsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("apps")) fromJsonValue(json["apps"], out.apps);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::dev::v1::ListAuthorizedAppsResponse& a, const ::tokuly::dev::v1::ListAuthorizedAppsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListAuthorizedAppsResponse& a, const ::tokuly::dev::v1::ListAuthorizedAppsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListBotTokensRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.bot_id.empty()) obj["botId"] = toJsonValue(value.bot_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListBotTokensRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("botId")) fromJsonValue(json["botId"], out.bot_id);
}
inline bool operator==(const ::tokuly::dev::v1::ListBotTokensRequest& a, const ::tokuly::dev::v1::ListBotTokensRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListBotTokensRequest& a, const ::tokuly::dev::v1::ListBotTokensRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListBotTokensResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tokens.empty()) obj["tokens"] = toJsonValue(value.tokens);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListBotTokensResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tokens")) fromJsonValue(json["tokens"], out.tokens);
}
inline bool operator==(const ::tokuly::dev::v1::ListBotTokensResponse& a, const ::tokuly::dev::v1::ListBotTokensResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListBotTokensResponse& a, const ::tokuly::dev::v1::ListBotTokensResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListBotTransfersRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListBotTransfersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::ListBotTransfersRequest& a, const ::tokuly::dev::v1::ListBotTransfersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListBotTransfersRequest& a, const ::tokuly::dev::v1::ListBotTransfersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListBotTransfersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.outgoing.empty()) obj["outgoing"] = toJsonValue(value.outgoing);
  if (!value.incoming.empty()) obj["incoming"] = toJsonValue(value.incoming);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListBotTransfersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("outgoing")) fromJsonValue(json["outgoing"], out.outgoing);
  if (json.contains("incoming")) fromJsonValue(json["incoming"], out.incoming);
}
inline bool operator==(const ::tokuly::dev::v1::ListBotTransfersResponse& a, const ::tokuly::dev::v1::ListBotTransfersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListBotTransfersResponse& a, const ::tokuly::dev::v1::ListBotTransfersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListBotsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListBotsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::ListBotsRequest& a, const ::tokuly::dev::v1::ListBotsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListBotsRequest& a, const ::tokuly::dev::v1::ListBotsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListBotsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.bots.empty()) obj["bots"] = toJsonValue(value.bots);
  if (value.max_bots != 0) obj["maxBots"] = toJsonValue(value.max_bots);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListBotsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("bots")) fromJsonValue(json["bots"], out.bots);
  if (json.contains("maxBots")) fromJsonValue(json["maxBots"], out.max_bots);
}
inline bool operator==(const ::tokuly::dev::v1::ListBotsResponse& a, const ::tokuly::dev::v1::ListBotsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListBotsResponse& a, const ::tokuly::dev::v1::ListBotsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListDeliveriesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.webhook_id.empty()) obj["webhookId"] = toJsonValue(value.webhook_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListDeliveriesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("webhookId")) fromJsonValue(json["webhookId"], out.webhook_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
}
inline bool operator==(const ::tokuly::dev::v1::ListDeliveriesRequest& a, const ::tokuly::dev::v1::ListDeliveriesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListDeliveriesRequest& a, const ::tokuly::dev::v1::ListDeliveriesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListDeliveriesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.deliveries.empty()) obj["deliveries"] = toJsonValue(value.deliveries);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListDeliveriesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("deliveries")) fromJsonValue(json["deliveries"], out.deliveries);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::dev::v1::ListDeliveriesResponse& a, const ::tokuly::dev::v1::ListDeliveriesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListDeliveriesResponse& a, const ::tokuly::dev::v1::ListDeliveriesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListEventTypesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListEventTypesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::ListEventTypesRequest& a, const ::tokuly::dev::v1::ListEventTypesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListEventTypesRequest& a, const ::tokuly::dev::v1::ListEventTypesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListEventTypesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.event_types.empty()) obj["eventTypes"] = toJsonValue(value.event_types);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListEventTypesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("eventTypes")) fromJsonValue(json["eventTypes"], out.event_types);
}
inline bool operator==(const ::tokuly::dev::v1::ListEventTypesResponse& a, const ::tokuly::dev::v1::ListEventTypesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListEventTypesResponse& a, const ::tokuly::dev::v1::ListEventTypesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListMiniAppReviewsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListMiniAppReviewsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::dev::v1::ListMiniAppReviewsRequest& a, const ::tokuly::dev::v1::ListMiniAppReviewsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListMiniAppReviewsRequest& a, const ::tokuly::dev::v1::ListMiniAppReviewsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListMiniAppReviewsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.reviews.empty()) obj["reviews"] = toJsonValue(value.reviews);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListMiniAppReviewsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("reviews")) fromJsonValue(json["reviews"], out.reviews);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::dev::v1::ListMiniAppReviewsResponse& a, const ::tokuly::dev::v1::ListMiniAppReviewsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListMiniAppReviewsResponse& a, const ::tokuly::dev::v1::ListMiniAppReviewsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListMiniAppScopesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListMiniAppScopesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::ListMiniAppScopesRequest& a, const ::tokuly::dev::v1::ListMiniAppScopesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListMiniAppScopesRequest& a, const ::tokuly::dev::v1::ListMiniAppScopesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListMiniAppScopesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListMiniAppScopesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
}
inline bool operator==(const ::tokuly::dev::v1::ListMiniAppScopesResponse& a, const ::tokuly::dev::v1::ListMiniAppScopesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListMiniAppScopesResponse& a, const ::tokuly::dev::v1::ListMiniAppScopesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListMiniAppsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListMiniAppsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::dev::v1::ListMiniAppsRequest& a, const ::tokuly::dev::v1::ListMiniAppsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListMiniAppsRequest& a, const ::tokuly::dev::v1::ListMiniAppsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListMiniAppsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.mini_apps.empty()) obj["miniApps"] = toJsonValue(value.mini_apps);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListMiniAppsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("miniApps")) fromJsonValue(json["miniApps"], out.mini_apps);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::dev::v1::ListMiniAppsResponse& a, const ::tokuly::dev::v1::ListMiniAppsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListMiniAppsResponse& a, const ::tokuly::dev::v1::ListMiniAppsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListScopesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListScopesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::ListScopesRequest& a, const ::tokuly::dev::v1::ListScopesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListScopesRequest& a, const ::tokuly::dev::v1::ListScopesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListScopesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListScopesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
}
inline bool operator==(const ::tokuly::dev::v1::ListScopesResponse& a, const ::tokuly::dev::v1::ListScopesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListScopesResponse& a, const ::tokuly::dev::v1::ListScopesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListServicesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.domain.empty()) obj["domain"] = toJsonValue(value.domain);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListServicesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("domain")) fromJsonValue(json["domain"], out.domain);
}
inline bool operator==(const ::tokuly::dev::v1::ListServicesRequest& a, const ::tokuly::dev::v1::ListServicesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListServicesRequest& a, const ::tokuly::dev::v1::ListServicesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListServicesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.services.empty()) obj["services"] = toJsonValue(value.services);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListServicesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("services")) fromJsonValue(json["services"], out.services);
}
inline bool operator==(const ::tokuly::dev::v1::ListServicesResponse& a, const ::tokuly::dev::v1::ListServicesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListServicesResponse& a, const ::tokuly::dev::v1::ListServicesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListTokensRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListTokensRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::dev::v1::ListTokensRequest& a, const ::tokuly::dev::v1::ListTokensRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListTokensRequest& a, const ::tokuly::dev::v1::ListTokensRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListTokensResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.tokens.empty()) obj["tokens"] = toJsonValue(value.tokens);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListTokensResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tokens")) fromJsonValue(json["tokens"], out.tokens);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::dev::v1::ListTokensResponse& a, const ::tokuly::dev::v1::ListTokensResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListTokensResponse& a, const ::tokuly::dev::v1::ListTokensResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListWebhooksRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.bot_id.empty()) obj["botId"] = toJsonValue(value.bot_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListWebhooksRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("botId")) fromJsonValue(json["botId"], out.bot_id);
}
inline bool operator==(const ::tokuly::dev::v1::ListWebhooksRequest& a, const ::tokuly::dev::v1::ListWebhooksRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListWebhooksRequest& a, const ::tokuly::dev::v1::ListWebhooksRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ListWebhooksResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.webhooks.empty()) obj["webhooks"] = toJsonValue(value.webhooks);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ListWebhooksResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("webhooks")) fromJsonValue(json["webhooks"], out.webhooks);
}
inline bool operator==(const ::tokuly::dev::v1::ListWebhooksResponse& a, const ::tokuly::dev::v1::ListWebhooksResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ListWebhooksResponse& a, const ::tokuly::dev::v1::ListWebhooksResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::MiniApp& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.icon) obj["icon"] = toJsonValue(*value.icon);
  if (!value.launch_url.empty()) obj["launchUrl"] = toJsonValue(value.launch_url);
  if (!value.origin.empty()) obj["origin"] = toJsonValue(value.origin);
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  if (value.developer) obj["developer"] = toJsonValue(*value.developer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::MiniApp& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("icon")) fromJsonValue(json["icon"], out.icon);
  if (json.contains("launchUrl")) fromJsonValue(json["launchUrl"], out.launch_url);
  if (json.contains("origin")) fromJsonValue(json["origin"], out.origin);
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
  if (json.contains("developer")) fromJsonValue(json["developer"], out.developer);
}
inline bool operator==(const ::tokuly::dev::v1::MiniApp& a, const ::tokuly::dev::v1::MiniApp& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::MiniApp& a, const ::tokuly::dev::v1::MiniApp& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::MiniAppManifest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.icon) obj["icon"] = toJsonValue(*value.icon);
  if (!value.launch_url.empty()) obj["launchUrl"] = toJsonValue(value.launch_url);
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::MiniAppManifest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("icon")) fromJsonValue(json["icon"], out.icon);
  if (json.contains("launchUrl")) fromJsonValue(json["launchUrl"], out.launch_url);
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
}
inline bool operator==(const ::tokuly::dev::v1::MiniAppManifest& a, const ::tokuly::dev::v1::MiniAppManifest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::MiniAppManifest& a, const ::tokuly::dev::v1::MiniAppManifest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::MiniAppPerson& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (!value.app_user_id.empty()) obj["appUserId"] = toJsonValue(value.app_user_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.avatar_url.empty()) obj["avatarUrl"] = toJsonValue(value.avatar_url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::MiniAppPerson& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("appUserId")) fromJsonValue(json["appUserId"], out.app_user_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("avatarUrl")) fromJsonValue(json["avatarUrl"], out.avatar_url);
}
inline bool operator==(const ::tokuly::dev::v1::MiniAppPerson& a, const ::tokuly::dev::v1::MiniAppPerson& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::MiniAppPerson& a, const ::tokuly::dev::v1::MiniAppPerson& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::MiniAppReview& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  if (value.app) obj["app"] = toJsonValue(*value.app);
  if (value.draft) obj["draft"] = toJsonValue(*value.draft);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (value.revision != 0) obj["revision"] = toJsonValue(value.revision);
  if (!value.review_note.empty()) obj["reviewNote"] = toJsonValue(value.review_note);
  if (value.submitted_at.seconds != 0 || value.submitted_at.nanos != 0) obj["submittedAt"] = toJsonValue(value.submitted_at);
  if (value.reviewed_at.seconds != 0 || value.reviewed_at.nanos != 0) obj["reviewedAt"] = toJsonValue(value.reviewed_at);
  if (value.live) obj["live"] = toJsonValue(*value.live);
  if (value.approved_at.seconds != 0 || value.approved_at.nanos != 0) obj["approvedAt"] = toJsonValue(value.approved_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::MiniAppReview& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
  if (json.contains("app")) fromJsonValue(json["app"], out.app);
  if (json.contains("draft")) fromJsonValue(json["draft"], out.draft);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("revision")) fromJsonValue(json["revision"], out.revision);
  if (json.contains("reviewNote")) fromJsonValue(json["reviewNote"], out.review_note);
  if (json.contains("submittedAt")) fromJsonValue(json["submittedAt"], out.submitted_at);
  if (json.contains("reviewedAt")) fromJsonValue(json["reviewedAt"], out.reviewed_at);
  if (json.contains("live")) fromJsonValue(json["live"], out.live);
  if (json.contains("approvedAt")) fromJsonValue(json["approvedAt"], out.approved_at);
}
inline bool operator==(const ::tokuly::dev::v1::MiniAppReview& a, const ::tokuly::dev::v1::MiniAppReview& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::MiniAppReview& a, const ::tokuly::dev::v1::MiniAppReview& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::MiniAppScope& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.scope.empty()) obj["scope"] = toJsonValue(value.scope);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::MiniAppScope& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("scope")) fromJsonValue(json["scope"], out.scope);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
}
inline bool operator==(const ::tokuly::dev::v1::MiniAppScope& a, const ::tokuly::dev::v1::MiniAppScope& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::MiniAppScope& a, const ::tokuly::dev::v1::MiniAppScope& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::OfferBotTransferRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.bot_id.empty()) obj["botId"] = toJsonValue(value.bot_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::OfferBotTransferRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("botId")) fromJsonValue(json["botId"], out.bot_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::dev::v1::OfferBotTransferRequest& a, const ::tokuly::dev::v1::OfferBotTransferRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::OfferBotTransferRequest& a, const ::tokuly::dev::v1::OfferBotTransferRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::OfferBotTransferResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.transfer) obj["transfer"] = toJsonValue(*value.transfer);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::OfferBotTransferResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("transfer")) fromJsonValue(json["transfer"], out.transfer);
}
inline bool operator==(const ::tokuly::dev::v1::OfferBotTransferResponse& a, const ::tokuly::dev::v1::OfferBotTransferResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::OfferBotTransferResponse& a, const ::tokuly::dev::v1::OfferBotTransferResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::PingWebhookRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.webhook_id.empty()) obj["webhookId"] = toJsonValue(value.webhook_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::PingWebhookRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("webhookId")) fromJsonValue(json["webhookId"], out.webhook_id);
}
inline bool operator==(const ::tokuly::dev::v1::PingWebhookRequest& a, const ::tokuly::dev::v1::PingWebhookRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::PingWebhookRequest& a, const ::tokuly::dev::v1::PingWebhookRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::PingWebhookResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.delivery) obj["delivery"] = toJsonValue(*value.delivery);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::PingWebhookResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("delivery")) fromJsonValue(json["delivery"], out.delivery);
}
inline bool operator==(const ::tokuly::dev::v1::PingWebhookResponse& a, const ::tokuly::dev::v1::PingWebhookResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::PingWebhookResponse& a, const ::tokuly::dev::v1::PingWebhookResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::PublicApp& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.icon) obj["icon"] = toJsonValue(*value.icon);
  if (!value.homepage_url.empty()) obj["homepageUrl"] = toJsonValue(value.homepage_url);
  if (!value.privacy_policy_url.empty()) obj["privacyPolicyUrl"] = toJsonValue(value.privacy_policy_url);
  if (value.owner) obj["owner"] = toJsonValue(*value.owner);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.user_count != 0) obj["userCount"] = toJsonValue(value.user_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::PublicApp& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("icon")) fromJsonValue(json["icon"], out.icon);
  if (json.contains("homepageUrl")) fromJsonValue(json["homepageUrl"], out.homepage_url);
  if (json.contains("privacyPolicyUrl")) fromJsonValue(json["privacyPolicyUrl"], out.privacy_policy_url);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("userCount")) fromJsonValue(json["userCount"], out.user_count);
}
inline bool operator==(const ::tokuly::dev::v1::PublicApp& a, const ::tokuly::dev::v1::PublicApp& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::PublicApp& a, const ::tokuly::dev::v1::PublicApp& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ReplayDeliveryRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.delivery_id.empty()) obj["deliveryId"] = toJsonValue(value.delivery_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ReplayDeliveryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("deliveryId")) fromJsonValue(json["deliveryId"], out.delivery_id);
}
inline bool operator==(const ::tokuly::dev::v1::ReplayDeliveryRequest& a, const ::tokuly::dev::v1::ReplayDeliveryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ReplayDeliveryRequest& a, const ::tokuly::dev::v1::ReplayDeliveryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ReplayDeliveryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.delivery) obj["delivery"] = toJsonValue(*value.delivery);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ReplayDeliveryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("delivery")) fromJsonValue(json["delivery"], out.delivery);
}
inline bool operator==(const ::tokuly::dev::v1::ReplayDeliveryResponse& a, const ::tokuly::dev::v1::ReplayDeliveryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ReplayDeliveryResponse& a, const ::tokuly::dev::v1::ReplayDeliveryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ReviewMiniAppRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  if (value.revision != 0) obj["revision"] = toJsonValue(value.revision);
  if (value.approve != 0) obj["approve"] = toJsonValue(value.approve);
  if (!value.note.empty()) obj["note"] = toJsonValue(value.note);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ReviewMiniAppRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
  if (json.contains("revision")) fromJsonValue(json["revision"], out.revision);
  if (json.contains("approve")) fromJsonValue(json["approve"], out.approve);
  if (json.contains("note")) fromJsonValue(json["note"], out.note);
}
inline bool operator==(const ::tokuly::dev::v1::ReviewMiniAppRequest& a, const ::tokuly::dev::v1::ReviewMiniAppRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ReviewMiniAppRequest& a, const ::tokuly::dev::v1::ReviewMiniAppRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ReviewMiniAppResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.review) obj["review"] = toJsonValue(*value.review);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ReviewMiniAppResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("review")) fromJsonValue(json["review"], out.review);
}
inline bool operator==(const ::tokuly::dev::v1::ReviewMiniAppResponse& a, const ::tokuly::dev::v1::ReviewMiniAppResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ReviewMiniAppResponse& a, const ::tokuly::dev::v1::ReviewMiniAppResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeAuthorizedAppRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeAuthorizedAppRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
}
inline bool operator==(const ::tokuly::dev::v1::RevokeAuthorizedAppRequest& a, const ::tokuly::dev::v1::RevokeAuthorizedAppRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::RevokeAuthorizedAppRequest& a, const ::tokuly::dev::v1::RevokeAuthorizedAppRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeAuthorizedAppResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeAuthorizedAppResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::RevokeAuthorizedAppResponse& a, const ::tokuly::dev::v1::RevokeAuthorizedAppResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::RevokeAuthorizedAppResponse& a, const ::tokuly::dev::v1::RevokeAuthorizedAppResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeBotTokenRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.token_id.empty()) obj["tokenId"] = toJsonValue(value.token_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeBotTokenRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tokenId")) fromJsonValue(json["tokenId"], out.token_id);
}
inline bool operator==(const ::tokuly::dev::v1::RevokeBotTokenRequest& a, const ::tokuly::dev::v1::RevokeBotTokenRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::RevokeBotTokenRequest& a, const ::tokuly::dev::v1::RevokeBotTokenRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeBotTokenResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeBotTokenResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::RevokeBotTokenResponse& a, const ::tokuly::dev::v1::RevokeBotTokenResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::RevokeBotTokenResponse& a, const ::tokuly::dev::v1::RevokeBotTokenResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeMiniAppGrantRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeMiniAppGrantRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
}
inline bool operator==(const ::tokuly::dev::v1::RevokeMiniAppGrantRequest& a, const ::tokuly::dev::v1::RevokeMiniAppGrantRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::RevokeMiniAppGrantRequest& a, const ::tokuly::dev::v1::RevokeMiniAppGrantRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeMiniAppGrantResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeMiniAppGrantResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::RevokeMiniAppGrantResponse& a, const ::tokuly::dev::v1::RevokeMiniAppGrantResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::RevokeMiniAppGrantResponse& a, const ::tokuly::dev::v1::RevokeMiniAppGrantResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeTokenRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.token_id.empty()) obj["tokenId"] = toJsonValue(value.token_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeTokenRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("tokenId")) fromJsonValue(json["tokenId"], out.token_id);
}
inline bool operator==(const ::tokuly::dev::v1::RevokeTokenRequest& a, const ::tokuly::dev::v1::RevokeTokenRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::RevokeTokenRequest& a, const ::tokuly::dev::v1::RevokeTokenRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RevokeTokenResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RevokeTokenResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::dev::v1::RevokeTokenResponse& a, const ::tokuly::dev::v1::RevokeTokenResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::RevokeTokenResponse& a, const ::tokuly::dev::v1::RevokeTokenResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RotateClientSecretRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  if (value.revoke_previous != 0) obj["revokePrevious"] = toJsonValue(value.revoke_previous);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RotateClientSecretRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
  if (json.contains("revokePrevious")) fromJsonValue(json["revokePrevious"], out.revoke_previous);
}
inline bool operator==(const ::tokuly::dev::v1::RotateClientSecretRequest& a, const ::tokuly::dev::v1::RotateClientSecretRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::RotateClientSecretRequest& a, const ::tokuly::dev::v1::RotateClientSecretRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RotateClientSecretResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.app) obj["app"] = toJsonValue(*value.app);
  if (!value.client_secret.empty()) obj["clientSecret"] = toJsonValue(value.client_secret);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RotateClientSecretResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("app")) fromJsonValue(json["app"], out.app);
  if (json.contains("clientSecret")) fromJsonValue(json["clientSecret"], out.client_secret);
}
inline bool operator==(const ::tokuly::dev::v1::RotateClientSecretResponse& a, const ::tokuly::dev::v1::RotateClientSecretResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::RotateClientSecretResponse& a, const ::tokuly::dev::v1::RotateClientSecretResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RotateWebhookSecretRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.webhook_id.empty()) obj["webhookId"] = toJsonValue(value.webhook_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RotateWebhookSecretRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("webhookId")) fromJsonValue(json["webhookId"], out.webhook_id);
}
inline bool operator==(const ::tokuly::dev::v1::RotateWebhookSecretRequest& a, const ::tokuly::dev::v1::RotateWebhookSecretRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::RotateWebhookSecretRequest& a, const ::tokuly::dev::v1::RotateWebhookSecretRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::RotateWebhookSecretResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.webhook) obj["webhook"] = toJsonValue(*value.webhook);
  if (!value.secret.empty()) obj["secret"] = toJsonValue(value.secret);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::RotateWebhookSecretResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("webhook")) fromJsonValue(json["webhook"], out.webhook);
  if (json.contains("secret")) fromJsonValue(json["secret"], out.secret);
}
inline bool operator==(const ::tokuly::dev::v1::RotateWebhookSecretResponse& a, const ::tokuly::dev::v1::RotateWebhookSecretResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::RotateWebhookSecretResponse& a, const ::tokuly::dev::v1::RotateWebhookSecretResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::ScopeInfo& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.scope.empty()) obj["scope"] = toJsonValue(value.scope);
  if (!value.domain.empty()) obj["domain"] = toJsonValue(value.domain);
  if (value.write != 0) obj["write"] = toJsonValue(value.write);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (value.sensitive != 0) obj["sensitive"] = toJsonValue(value.sensitive);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::ScopeInfo& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("scope")) fromJsonValue(json["scope"], out.scope);
  if (json.contains("domain")) fromJsonValue(json["domain"], out.domain);
  if (json.contains("write")) fromJsonValue(json["write"], out.write);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("sensitive")) fromJsonValue(json["sensitive"], out.sensitive);
}
inline bool operator==(const ::tokuly::dev::v1::ScopeInfo& a, const ::tokuly::dev::v1::ScopeInfo& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::ScopeInfo& a, const ::tokuly::dev::v1::ScopeInfo& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::SetBotDisabledRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.bot_id.empty()) obj["botId"] = toJsonValue(value.bot_id);
  if (value.disabled != 0) obj["disabled"] = toJsonValue(value.disabled);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::SetBotDisabledRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("botId")) fromJsonValue(json["botId"], out.bot_id);
  if (json.contains("disabled")) fromJsonValue(json["disabled"], out.disabled);
}
inline bool operator==(const ::tokuly::dev::v1::SetBotDisabledRequest& a, const ::tokuly::dev::v1::SetBotDisabledRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::SetBotDisabledRequest& a, const ::tokuly::dev::v1::SetBotDisabledRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::SetBotDisabledResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.bot) obj["bot"] = toJsonValue(*value.bot);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::SetBotDisabledResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("bot")) fromJsonValue(json["bot"], out.bot);
}
inline bool operator==(const ::tokuly::dev::v1::SetBotDisabledResponse& a, const ::tokuly::dev::v1::SetBotDisabledResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::SetBotDisabledResponse& a, const ::tokuly::dev::v1::SetBotDisabledResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::SetMiniAppManifestRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.icon_asset_id) obj["iconAssetId"] = toJsonValue(*value.icon_asset_id);
  if (!value.launch_url.empty()) obj["launchUrl"] = toJsonValue(value.launch_url);
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::SetMiniAppManifestRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("iconAssetId")) fromJsonValue(json["iconAssetId"], out.icon_asset_id);
  if (json.contains("launchUrl")) fromJsonValue(json["launchUrl"], out.launch_url);
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
}
inline bool operator==(const ::tokuly::dev::v1::SetMiniAppManifestRequest& a, const ::tokuly::dev::v1::SetMiniAppManifestRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::SetMiniAppManifestRequest& a, const ::tokuly::dev::v1::SetMiniAppManifestRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::SetMiniAppManifestResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.review) obj["review"] = toJsonValue(*value.review);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::SetMiniAppManifestResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("review")) fromJsonValue(json["review"], out.review);
}
inline bool operator==(const ::tokuly::dev::v1::SetMiniAppManifestResponse& a, const ::tokuly::dev::v1::SetMiniAppManifestResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::SetMiniAppManifestResponse& a, const ::tokuly::dev::v1::SetMiniAppManifestResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::StartMiniAppSignInRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  if (!value.code_challenge.empty()) obj["codeChallenge"] = toJsonValue(value.code_challenge);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::StartMiniAppSignInRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
  if (json.contains("codeChallenge")) fromJsonValue(json["codeChallenge"], out.code_challenge);
}
inline bool operator==(const ::tokuly::dev::v1::StartMiniAppSignInRequest& a, const ::tokuly::dev::v1::StartMiniAppSignInRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::StartMiniAppSignInRequest& a, const ::tokuly::dev::v1::StartMiniAppSignInRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::StartMiniAppSignInResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.code.empty()) obj["code"] = toJsonValue(value.code);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::StartMiniAppSignInResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("code")) fromJsonValue(json["code"], out.code);
}
inline bool operator==(const ::tokuly::dev::v1::StartMiniAppSignInResponse& a, const ::tokuly::dev::v1::StartMiniAppSignInResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::StartMiniAppSignInResponse& a, const ::tokuly::dev::v1::StartMiniAppSignInResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::SubmitMiniAppRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::SubmitMiniAppRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
}
inline bool operator==(const ::tokuly::dev::v1::SubmitMiniAppRequest& a, const ::tokuly::dev::v1::SubmitMiniAppRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::SubmitMiniAppRequest& a, const ::tokuly::dev::v1::SubmitMiniAppRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::SubmitMiniAppResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.review) obj["review"] = toJsonValue(*value.review);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::SubmitMiniAppResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("review")) fromJsonValue(json["review"], out.review);
}
inline bool operator==(const ::tokuly::dev::v1::SubmitMiniAppResponse& a, const ::tokuly::dev::v1::SubmitMiniAppResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::SubmitMiniAppResponse& a, const ::tokuly::dev::v1::SubmitMiniAppResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UpdateAppRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.app_id.empty()) obj["appId"] = toJsonValue(value.app_id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.homepage_url.empty()) obj["homepageUrl"] = toJsonValue(value.homepage_url);
  if (!value.privacy_policy_url.empty()) obj["privacyPolicyUrl"] = toJsonValue(value.privacy_policy_url);
  if (!value.redirect_uris.empty()) obj["redirectUris"] = toJsonValue(value.redirect_uris);
  if (!value.scopes.empty()) obj["scopes"] = toJsonValue(value.scopes);
  if (value.icon_asset_id) obj["iconAssetId"] = toJsonValue(*value.icon_asset_id);
  if (value.device_flow != 0) obj["deviceFlow"] = toJsonValue(value.device_flow);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UpdateAppRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("appId")) fromJsonValue(json["appId"], out.app_id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("homepageUrl")) fromJsonValue(json["homepageUrl"], out.homepage_url);
  if (json.contains("privacyPolicyUrl")) fromJsonValue(json["privacyPolicyUrl"], out.privacy_policy_url);
  if (json.contains("redirectUris")) fromJsonValue(json["redirectUris"], out.redirect_uris);
  if (json.contains("scopes")) fromJsonValue(json["scopes"], out.scopes);
  if (json.contains("iconAssetId")) fromJsonValue(json["iconAssetId"], out.icon_asset_id);
  if (json.contains("deviceFlow")) fromJsonValue(json["deviceFlow"], out.device_flow);
}
inline bool operator==(const ::tokuly::dev::v1::UpdateAppRequest& a, const ::tokuly::dev::v1::UpdateAppRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::UpdateAppRequest& a, const ::tokuly::dev::v1::UpdateAppRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UpdateAppResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.app) obj["app"] = toJsonValue(*value.app);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UpdateAppResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("app")) fromJsonValue(json["app"], out.app);
}
inline bool operator==(const ::tokuly::dev::v1::UpdateAppResponse& a, const ::tokuly::dev::v1::UpdateAppResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::UpdateAppResponse& a, const ::tokuly::dev::v1::UpdateAppResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UpdateBotRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.bot_id.empty()) obj["botId"] = toJsonValue(value.bot_id);
  if (value.display_name) obj["displayName"] = toJsonValue(*value.display_name);
  if (value.handle) obj["handle"] = toJsonValue(*value.handle);
  if (value.bio) obj["bio"] = toJsonValue(*value.bio);
  if (value.avatar_asset_id) obj["avatarAssetId"] = toJsonValue(*value.avatar_asset_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UpdateBotRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("botId")) fromJsonValue(json["botId"], out.bot_id);
  if (json.contains("displayName")) fromJsonValue(json["displayName"], out.display_name);
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
  if (json.contains("bio")) fromJsonValue(json["bio"], out.bio);
  if (json.contains("avatarAssetId")) fromJsonValue(json["avatarAssetId"], out.avatar_asset_id);
}
inline bool operator==(const ::tokuly::dev::v1::UpdateBotRequest& a, const ::tokuly::dev::v1::UpdateBotRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::UpdateBotRequest& a, const ::tokuly::dev::v1::UpdateBotRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UpdateBotResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.bot) obj["bot"] = toJsonValue(*value.bot);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UpdateBotResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("bot")) fromJsonValue(json["bot"], out.bot);
}
inline bool operator==(const ::tokuly::dev::v1::UpdateBotResponse& a, const ::tokuly::dev::v1::UpdateBotResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::UpdateBotResponse& a, const ::tokuly::dev::v1::UpdateBotResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UpdateWebhookRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.webhook_id.empty()) obj["webhookId"] = toJsonValue(value.webhook_id);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.event_types.empty()) obj["eventTypes"] = toJsonValue(value.event_types);
  if (value.paused != 0) obj["paused"] = toJsonValue(value.paused);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UpdateWebhookRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("webhookId")) fromJsonValue(json["webhookId"], out.webhook_id);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("eventTypes")) fromJsonValue(json["eventTypes"], out.event_types);
  if (json.contains("paused")) fromJsonValue(json["paused"], out.paused);
}
inline bool operator==(const ::tokuly::dev::v1::UpdateWebhookRequest& a, const ::tokuly::dev::v1::UpdateWebhookRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::UpdateWebhookRequest& a, const ::tokuly::dev::v1::UpdateWebhookRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UpdateWebhookResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.webhook) obj["webhook"] = toJsonValue(*value.webhook);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UpdateWebhookResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("webhook")) fromJsonValue(json["webhook"], out.webhook);
}
inline bool operator==(const ::tokuly::dev::v1::UpdateWebhookResponse& a, const ::tokuly::dev::v1::UpdateWebhookResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::UpdateWebhookResponse& a, const ::tokuly::dev::v1::UpdateWebhookResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UsageDay& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.date.empty()) obj["date"] = toJsonValue(value.date);
  if (value.requests != 0) obj["requests"] = toJsonValue(value.requests);
  if (value.errors != 0) obj["errors"] = toJsonValue(value.errors);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UsageDay& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("date")) fromJsonValue(json["date"], out.date);
  if (json.contains("requests")) fromJsonValue(json["requests"], out.requests);
  if (json.contains("errors")) fromJsonValue(json["errors"], out.errors);
}
inline bool operator==(const ::tokuly::dev::v1::UsageDay& a, const ::tokuly::dev::v1::UsageDay& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::UsageDay& a, const ::tokuly::dev::v1::UsageDay& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::UsageMethod& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.procedure.empty()) obj["procedure"] = toJsonValue(value.procedure);
  if (value.requests != 0) obj["requests"] = toJsonValue(value.requests);
  if (value.errors != 0) obj["errors"] = toJsonValue(value.errors);
  if (value.average_ms != 0) obj["averageMs"] = toJsonValue(value.average_ms);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::UsageMethod& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("procedure")) fromJsonValue(json["procedure"], out.procedure);
  if (json.contains("requests")) fromJsonValue(json["requests"], out.requests);
  if (json.contains("errors")) fromJsonValue(json["errors"], out.errors);
  if (json.contains("averageMs")) fromJsonValue(json["averageMs"], out.average_ms);
}
inline bool operator==(const ::tokuly::dev::v1::UsageMethod& a, const ::tokuly::dev::v1::UsageMethod& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::UsageMethod& a, const ::tokuly::dev::v1::UsageMethod& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::Webhook& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.account_id.empty()) obj["accountId"] = toJsonValue(value.account_id);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (!value.event_types.empty()) obj["eventTypes"] = toJsonValue(value.event_types);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (!value.disabled_reason.empty()) obj["disabledReason"] = toJsonValue(value.disabled_reason);
  if (!value.secret_hint.empty()) obj["secretHint"] = toJsonValue(value.secret_hint);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  if (value.last_success_at.seconds != 0 || value.last_success_at.nanos != 0) obj["lastSuccessAt"] = toJsonValue(value.last_success_at);
  if (value.last_failure_at.seconds != 0 || value.last_failure_at.nanos != 0) obj["lastFailureAt"] = toJsonValue(value.last_failure_at);
  if (value.consecutive_failures != 0) obj["consecutiveFailures"] = toJsonValue(value.consecutive_failures);
  if (value.previous_secret_expires_at.seconds != 0 || value.previous_secret_expires_at.nanos != 0) obj["previousSecretExpiresAt"] = toJsonValue(value.previous_secret_expires_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::Webhook& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("accountId")) fromJsonValue(json["accountId"], out.account_id);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("eventTypes")) fromJsonValue(json["eventTypes"], out.event_types);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("disabledReason")) fromJsonValue(json["disabledReason"], out.disabled_reason);
  if (json.contains("secretHint")) fromJsonValue(json["secretHint"], out.secret_hint);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
  if (json.contains("lastSuccessAt")) fromJsonValue(json["lastSuccessAt"], out.last_success_at);
  if (json.contains("lastFailureAt")) fromJsonValue(json["lastFailureAt"], out.last_failure_at);
  if (json.contains("consecutiveFailures")) fromJsonValue(json["consecutiveFailures"], out.consecutive_failures);
  if (json.contains("previousSecretExpiresAt")) fromJsonValue(json["previousSecretExpiresAt"], out.previous_secret_expires_at);
}
inline bool operator==(const ::tokuly::dev::v1::Webhook& a, const ::tokuly::dev::v1::Webhook& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::Webhook& a, const ::tokuly::dev::v1::Webhook& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::dev::v1::WebhookEventType& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.type.empty()) obj["type"] = toJsonValue(value.type);
  if (value.description) obj["description"] = toJsonValue(*value.description);
  if (!value.scope.empty()) obj["scope"] = toJsonValue(value.scope);
  if (!value.payload.empty()) obj["payload"] = toJsonValue(value.payload);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::dev::v1::WebhookEventType& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("type")) fromJsonValue(json["type"], out.type);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("scope")) fromJsonValue(json["scope"], out.scope);
  if (json.contains("payload")) fromJsonValue(json["payload"], out.payload);
}
inline bool operator==(const ::tokuly::dev::v1::WebhookEventType& a, const ::tokuly::dev::v1::WebhookEventType& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::dev::v1::WebhookEventType& a, const ::tokuly::dev::v1::WebhookEventType& b) { return !(a == b); }

}  // namespace v1
}  // namespace dev
}  // namespace tokuly

