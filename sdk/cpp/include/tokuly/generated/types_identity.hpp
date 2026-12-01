// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/identity/v1/identity.proto), generator cpp-generate/1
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
namespace identity {
namespace v1 {
struct AppearanceSettings;
struct ApproveDeviceLoginRequest;
struct ApproveDeviceLoginResponse;
struct AuthCapabilities;
struct AuthResponse;
struct BatchGetUsersRequest;
struct BatchGetUsersResponse;
struct BeginConnectionRequest;
struct BeginConnectionResponse;
struct BeginPasskeyRegistrationRequest;
struct BeginPasskeyRegistrationResponse;
struct BeginPasskeySignInRequest;
struct BeginPasskeySignInResponse;
struct BeginTotpSetupRequest;
struct BeginTotpSetupResponse;
struct BirthdayView;
struct CancelAccountDeletionRequest;
struct CancelAccountDeletionResponse;
struct ChangeEmailRequest;
struct ChangeEmailResponse;
struct ChangePasswordRequest;
struct ChangePasswordResponse;
struct CheckHandleRequest;
struct CheckHandleResponse;
struct ClientInfo;
struct Connection;
struct CreateWebHandoffRequest;
struct CreateWebHandoffResponse;
struct DeckColumn;
struct DeckLayout;
struct DeleteConnectionRequest;
struct DeleteConnectionResponse;
struct DeletePasskeyRequest;
struct DeletePasskeyResponse;
struct DeviceAccount;
struct DisableTotpRequest;
struct DisableTotpResponse;
struct EnableTotpRequest;
struct EnableTotpResponse;
struct FinishConnectionRequest;
struct FinishConnectionResponse;
struct FinishPasskeyRegistrationRequest;
struct FinishPasskeyRegistrationResponse;
struct FinishPasskeySignInRequest;
struct GetAuthCapabilitiesRequest;
struct GetAuthCapabilitiesResponse;
struct GetDeviceLoginRequest;
struct GetDeviceLoginResponse;
struct GetMeRequest;
struct GetMeResponse;
struct GetProfileRequest;
struct GetProfileResponse;
struct GetProfileViewsRequest;
struct GetProfileViewsResponse;
struct GetSettingsRequest;
struct GetSettingsResponse;
struct ListConnectionsRequest;
struct ListConnectionsResponse;
struct ListDeviceAccountsRequest;
struct ListDeviceAccountsResponse;
struct ListPasskeysRequest;
struct ListPasskeysResponse;
struct ListProfilePromptsRequest;
struct ListProfilePromptsResponse;
struct ListSecurityEventsRequest;
struct ListSecurityEventsResponse;
struct ListSessionsRequest;
struct ListSessionsResponse;
struct Me;
struct NowPlaying;
struct Oshi;
struct OshiInput;
struct OshiList;
struct Passkey;
struct PinSongRequest;
struct PinSongResponse;
struct PinnedSong;
struct PollDeviceLoginRequest;
struct PollDeviceLoginResponse;
struct PrivacySettings;
struct Profile;
struct ProfileCard;
struct ProfileExtras;
struct ProfileFieldVisibility;
struct ProfileLink;
struct ProfileLinkInput;
struct ProfileLinkList;
struct ProfilePrompt;
struct ProfileQaCard;
struct ProfileQaCardInput;
struct ProfileQaCardList;
struct ProfileStats;
struct ProfileTag;
struct ProfileTagList;
struct ProfileTheme;
struct ProfileViewer;
struct RecheckProfileLinksRequest;
struct RecheckProfileLinksResponse;
struct RecordProfileViewRequest;
struct RecordProfileViewResponse;
struct RefreshTokenRequest;
struct RemoveDeviceAccountRequest;
struct RemoveDeviceAccountResponse;
struct RequestAccountDeletionRequest;
struct RequestAccountDeletionResponse;
struct RequestDataExportRequest;
struct RequestDataExportResponse;
struct RequestEmailVerificationRequest;
struct RequestEmailVerificationResponse;
struct RequestPasswordResetRequest;
struct RequestPasswordResetResponse;
struct ResetPasswordRequest;
struct ResetPasswordResponse;
struct RevokeSessionRequest;
struct RevokeSessionResponse;
struct SearchUsersRequest;
struct SearchUsersResponse;
struct SecurityEvent;
struct Session;
struct SetBirthdateRequest;
struct SetBirthdateResponse;
struct SetStatusRequest;
struct SetStatusResponse;
struct Settings;
struct SignInRequest;
struct SignOutRequest;
struct SignOutResponse;
struct SignUpRequest;
struct StartDeviceLoginRequest;
struct StartDeviceLoginResponse;
struct Status;
struct SuggestProfileTagsRequest;
struct SuggestProfileTagsResponse;
struct SwitchAccountRequest;
struct TagSuggestion;
struct ThemeColors;
struct UpdateProfileExtrasRequest;
struct UpdateProfileExtrasResponse;
struct UpdateProfileRequest;
struct UpdateProfileResponse;
struct UpdateSettingsRequest;
struct UpdateSettingsResponse;
struct UserSearchResult;
struct VerifyEmailRequest;
struct VerifyEmailResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class Audience : int32_t {
  AUDIENCE_UNSPECIFIED = 0,
  AUDIENCE_EVERYONE = 1,
  AUDIENCE_FRIENDS_OF_FRIENDS = 2,
  AUDIENCE_FRIENDS = 3,
  AUDIENCE_NOBODY = 4,
};

enum class BloodType : int32_t {
  BLOOD_TYPE_UNSPECIFIED = 0,
  BLOOD_TYPE_A = 1,
  BLOOD_TYPE_B = 2,
  BLOOD_TYPE_O = 3,
  BLOOD_TYPE_AB = 4,
};

enum class DeviceLoginStatus : int32_t {
  DEVICE_LOGIN_STATUS_UNSPECIFIED = 0,
  DEVICE_LOGIN_STATUS_PENDING = 1,
  DEVICE_LOGIN_STATUS_APPROVED = 2,
  DEVICE_LOGIN_STATUS_DENIED = 3,
  DEVICE_LOGIN_STATUS_EXPIRED = 4,
};

enum class ProfileTagCategory : int32_t {
  PROFILE_TAG_CATEGORY_UNSPECIFIED = 0,
  PROFILE_TAG_CATEGORY_MUSIC = 1,
  PROFILE_TAG_CATEGORY_GAMES = 2,
  PROFILE_TAG_CATEGORY_FOOD = 3,
  PROFILE_TAG_CATEGORY_ANIME_MANGA = 4,
  PROFILE_TAG_CATEGORY_SPORTS = 5,
  PROFILE_TAG_CATEGORY_MOVIES_TV = 6,
  PROFILE_TAG_CATEGORY_BOOKS = 7,
  PROFILE_TAG_CATEGORY_FASHION = 8,
  PROFILE_TAG_CATEGORY_OTHER = 9,
};

enum class ProfileThemeStyle : int32_t {
  PROFILE_THEME_STYLE_UNSPECIFIED = 0,
  PROFILE_THEME_STYLE_POP = 1,
  PROFILE_THEME_STYLE_PASTEL = 2,
  PROFILE_THEME_STYLE_NEON = 3,
  PROFILE_THEME_STYLE_MONO = 4,
  PROFILE_THEME_STYLE_NIGHT = 5,
};

enum class Relationship : int32_t {
  RELATIONSHIP_UNSPECIFIED = 0,
  RELATIONSHIP_NONE = 1,
  RELATIONSHIP_SELF = 2,
  RELATIONSHIP_FRIENDS = 3,
  RELATIONSHIP_REQUEST_SENT = 4,
  RELATIONSHIP_REQUEST_RECEIVED = 5,
  RELATIONSHIP_BLOCKED = 6,
};

enum class Zodiac : int32_t {
  ZODIAC_UNSPECIFIED = 0,
  ZODIAC_ARIES = 1,
  ZODIAC_TAURUS = 2,
  ZODIAC_GEMINI = 3,
  ZODIAC_CANCER = 4,
  ZODIAC_LEO = 5,
  ZODIAC_VIRGO = 6,
  ZODIAC_LIBRA = 7,
  ZODIAC_SCORPIO = 8,
  ZODIAC_SAGITTARIUS = 9,
  ZODIAC_CAPRICORN = 10,
  ZODIAC_AQUARIUS = 11,
  ZODIAC_PISCES = 12,
};

struct AppearanceSettings {
  std::string theme{};
  std::string map_style{};
  std::string accent_color{};
  int32_t dopamine_level{};
  bool sounds{};
  bool haptics{};
  std::string distance_unit{};
  bool autoplay{};
  std::unique_ptr<::tokuly::identity::v1::ThemeColors> custom_colors;
  std::unique_ptr<::tokuly::identity::v1::DeckLayout> deck;
};

struct ApproveDeviceLoginRequest {
  std::string user_code{};
  bool approve{};
};

struct ApproveDeviceLoginResponse {
};

struct AuthCapabilities {
  bool passkeys_available{};
};

struct AuthResponse {
  std::string access_token{};
  std::string refresh_token{};
  ::tokuly::Timestamp access_token_expires_at{};
  std::unique_ptr<::tokuly::identity::v1::Me> me;
  bool mfa_required{};
  std::string session_id{};
};

struct BatchGetUsersRequest {
  std::vector<std::string> user_ids;
};

struct BatchGetUsersResponse {
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> users;
};

struct BeginConnectionRequest {
  std::string provider{};
  std::string redirect_uri{};
};

struct BeginConnectionResponse {
  std::string authorization_url{};
  std::string state{};
};

struct BeginPasskeyRegistrationRequest {
  std::string name{};
  std::string current_password{};
};

struct BeginPasskeyRegistrationResponse {
  std::string challenge_id{};
  std::string options_json{};
};

struct BeginPasskeySignInRequest {
  std::string identifier{};
};

struct BeginPasskeySignInResponse {
  std::string challenge_id{};
  std::string options_json{};
};

struct BeginTotpSetupRequest {
};

struct BeginTotpSetupResponse {
  std::string secret{};
  std::string otpauth_url{};
};

struct BirthdayView {
  int32_t month{};
  int32_t day{};
  int32_t year{};
};

struct CancelAccountDeletionRequest {
};

struct CancelAccountDeletionResponse {
};

struct ChangeEmailRequest {
  std::string new_email{};
  std::string current_password{};
};

struct ChangeEmailResponse {
};

struct ChangePasswordRequest {
  std::string current_password{};
  std::string new_password{};
};

struct ChangePasswordResponse {
};

struct CheckHandleRequest {
  std::string handle{};
};

struct CheckHandleResponse {
  bool available{};
  std::string normalized{};
  std::string reason{};
};

struct ClientInfo {
  ::tokuly::common::v1::Platform platform{};
  std::string device_name{};
  std::string app_version{};
  std::string device_id{};
  std::string locale{};
  std::string time_zone{};
};

struct Connection {
  std::string provider{};
  std::string account_name{};
  ::tokuly::Timestamp connected_at{};
};

struct CreateWebHandoffRequest {
  std::string path{};
  std::string verifier_hash{};
};

struct CreateWebHandoffResponse {
  std::string url{};
  ::tokuly::Timestamp expires_at{};
};

struct DeckColumn {
struct ParamsEntry {
  std::string key{};
  std::string value{};
};

  std::string id{};
  std::string kind{};
  std::map<std::string, std::string> params;
  std::string title{};
  int32_t width{};
};

struct DeckLayout {
  bool enabled{};
  std::vector<std::unique_ptr<::tokuly::identity::v1::DeckColumn>> columns;
};

struct DeleteConnectionRequest {
  std::string provider{};
};

struct DeleteConnectionResponse {
};

struct DeletePasskeyRequest {
  std::string passkey_id{};
};

struct DeletePasskeyResponse {
};

struct DeviceAccount {
  std::string session_id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  bool active{};
  bool mfa_required{};
};

struct DisableTotpRequest {
  std::string code{};
};

struct DisableTotpResponse {
};

struct EnableTotpRequest {
  std::string code{};
  std::string current_password{};
};

struct EnableTotpResponse {
  std::vector<std::string> recovery_codes;
};

struct FinishConnectionRequest {
  std::string provider{};
  std::string code{};
  std::string state{};
};

struct FinishConnectionResponse {
  std::unique_ptr<::tokuly::identity::v1::Connection> connection;
};

struct FinishPasskeyRegistrationRequest {
  std::string challenge_id{};
  std::string credential_json{};
};

struct FinishPasskeyRegistrationResponse {
  std::unique_ptr<::tokuly::identity::v1::Passkey> passkey;
};

struct FinishPasskeySignInRequest {
  std::string challenge_id{};
  std::string credential_json{};
  std::unique_ptr<::tokuly::identity::v1::ClientInfo> client;
  bool add_account{};
};

struct GetAuthCapabilitiesRequest {
};

struct GetAuthCapabilitiesResponse {
  std::unique_ptr<::tokuly::identity::v1::AuthCapabilities> capabilities;
};

struct GetDeviceLoginRequest {
  std::string user_code{};
};

struct GetDeviceLoginResponse {
  std::unique_ptr<::tokuly::identity::v1::ClientInfo> client;
  ::tokuly::identity::v1::DeviceLoginStatus status{};
  ::tokuly::Timestamp expires_at{};
};

struct GetMeRequest {
};

struct GetMeResponse {
  std::unique_ptr<::tokuly::identity::v1::Me> me;
};

struct GetProfileRequest {
  struct Oneof_by_user_id { std::string value; };
  struct Oneof_by_handle { std::string value; };
  enum class ByCase { kNone = 0, kUserId, kHandle };
  std::variant<std::monostate, Oneof_by_user_id, Oneof_by_handle> by;
  ByCase by_case() const {
    if (std::holds_alternative<Oneof_by_user_id>(by)) return ByCase::kUserId;
    if (std::holds_alternative<Oneof_by_handle>(by)) return ByCase::kHandle;
    return ByCase::kNone;
  }
};

struct GetProfileResponse {
  std::unique_ptr<::tokuly::identity::v1::Profile> profile;
};

struct GetProfileViewsRequest {
};

struct GetProfileViewsResponse {
  int64_t total{};
  int32_t last_24h{};
  std::vector<std::unique_ptr<::tokuly::identity::v1::ProfileViewer>> viewers;
};

struct GetSettingsRequest {
};

struct GetSettingsResponse {
  std::unique_ptr<::tokuly::identity::v1::Settings> settings;
};

struct ListConnectionsRequest {
};

struct ListConnectionsResponse {
  std::vector<std::unique_ptr<::tokuly::identity::v1::Connection>> connections;
  std::vector<std::string> available_providers;
};

struct ListDeviceAccountsRequest {
  std::vector<std::string> refresh_tokens;
};

struct ListDeviceAccountsResponse {
  std::vector<std::unique_ptr<::tokuly::identity::v1::DeviceAccount>> accounts;
  int32_t limit{};
};

struct ListPasskeysRequest {
};

struct ListPasskeysResponse {
  std::vector<std::unique_ptr<::tokuly::identity::v1::Passkey>> passkeys;
};

struct ListProfilePromptsRequest {
};

struct ListProfilePromptsResponse {
  std::vector<std::unique_ptr<::tokuly::identity::v1::ProfilePrompt>> prompts;
};

struct ListSecurityEventsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListSecurityEventsResponse {
  std::vector<std::unique_ptr<::tokuly::identity::v1::SecurityEvent>> events;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListSessionsRequest {
};

struct ListSessionsResponse {
  std::vector<std::unique_ptr<::tokuly::identity::v1::Session>> sessions;
};

struct Me {
struct FeaturesEntry {
  std::string key{};
  bool value{};
};

  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string email{};
  bool email_verified{};
  std::string bio{};
  std::unique_ptr<::tokuly::common::v1::Image> banner;
  ::tokuly::Timestamp created_at{};
  bool totp_enabled{};
  int32_t passkey_count{};
  bool has_password{};
  std::vector<std::string> roles;
  ::tokuly::Timestamp deletion_scheduled_at{};
  std::unique_ptr<::tokuly::identity::v1::Status> status;
  std::string birthdate{};
  std::map<std::string, bool> features;
  std::string locale{};
  std::string time_zone{};
  std::unique_ptr<::tokuly::identity::v1::ProfileExtras> extras;
  bool bot{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> bot_owner;
  std::string school_name{};
  bool minor{};
  bool too_young{};
  ::tokuly::Timestamp too_young_until{};
};

struct NowPlaying {
  std::string provider{};
  std::string title{};
  std::string artist{};
  std::string album{};
  std::string artwork_url{};
  std::string track_url{};
  int32_t duration_ms{};
  int32_t progress_ms{};
  bool playing{};
  ::tokuly::Timestamp updated_at{};
};

struct Oshi {
  std::string id{};
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::Image> image;
  std::string url{};
  std::string emoji{};
};

struct OshiInput {
  std::string id{};
  std::string name{};
  std::optional<std::string> image_asset_id;
  std::string url{};
  std::string emoji{};
};

struct OshiList {
  std::vector<std::unique_ptr<::tokuly::identity::v1::OshiInput>> items;
};

struct Passkey {
  std::string id{};
  std::string name{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp last_used_at{};
};

struct PinSongRequest {
  std::string track{};
  bool clear{};
};

struct PinSongResponse {
  std::unique_ptr<::tokuly::identity::v1::PinnedSong> song;
};

struct PinnedSong {
  std::string provider{};
  std::string track_id{};
  std::string title{};
  std::string artist{};
  std::string album{};
  std::string artwork_url{};
  std::string track_url{};
  ::tokuly::Timestamp pinned_at{};
};

struct PollDeviceLoginRequest {
  std::string device_code{};
};

struct PollDeviceLoginResponse {
  ::tokuly::identity::v1::DeviceLoginStatus status{};
  std::unique_ptr<::tokuly::identity::v1::AuthResponse> auth;
};

struct PrivacySettings {
  ::tokuly::identity::v1::Audience friend_requests_from{};
  ::tokuly::identity::v1::Audience friend_list_visible_to{};
  ::tokuly::identity::v1::Audience footprints_visible_to{};
  bool nearby_discoverable{};
  bool share_battery{};
  bool share_activity{};
  bool share_online_status{};
  bool share_place_labels{};
  bool share_now_playing{};
  int32_t location_history_days{};
  bool record_history{};
  bool share_views{};
  ::tokuly::identity::v1::Audience direct_messages_from{};
  ::tokuly::identity::v1::Audience calls_from{};
  ::tokuly::common::v1::Visibility default_note_visibility{};
  ::tokuly::identity::v1::Audience birthday_visible_to{};
  bool birthday_show_year{};
  ::tokuly::identity::v1::Audience discoverable_to{};
};

struct Profile {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  std::string bio{};
  std::unique_ptr<::tokuly::common::v1::Image> banner;
  ::tokuly::Timestamp joined_at{};
  std::unique_ptr<::tokuly::identity::v1::Status> status;
  ::tokuly::identity::v1::Relationship relationship{};
  std::unique_ptr<::tokuly::identity::v1::ProfileStats> stats;
  std::unique_ptr<::tokuly::identity::v1::NowPlaying> now_playing;
  std::optional<double> distance_meters;
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> mutual_friends;
  int32_t mutual_friend_count{};
  ::tokuly::Timestamp friends_since{};
  bool best_friend{};
  std::string school_name{};
  std::vector<std::unique_ptr<::tokuly::identity::v1::ProfileCard>> cards;
  std::unique_ptr<::tokuly::identity::v1::ProfileExtras> extras;
  bool bot{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> bot_owner;
  std::unique_ptr<::tokuly::identity::v1::BirthdayView> birthday;
};

struct ProfileCard {
struct DataEntry {
  std::string key{};
  std::string value{};
};

  std::string kind{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> title;
  std::unique_ptr<::tokuly::common::v1::LocalizedText> text;
  std::string emoji{};
  std::unique_ptr<::tokuly::common::v1::Image> image;
  std::string path{};
  std::map<std::string, std::string> data;
  int32_t order{};
};

struct ProfileExtras {
  std::string mbti{};
  ::tokuly::identity::v1::BloodType blood_type{};
  std::string pronouns{};
  ::tokuly::identity::v1::Zodiac zodiac{};
  std::vector<std::unique_ptr<::tokuly::identity::v1::Oshi>> oshi;
  std::vector<std::unique_ptr<::tokuly::identity::v1::ProfileTag>> tags;
  std::vector<std::unique_ptr<::tokuly::identity::v1::ProfileLink>> links;
  std::string long_bio{};
  std::unique_ptr<::tokuly::identity::v1::ProfileTheme> theme;
  std::unique_ptr<::tokuly::identity::v1::PinnedSong> pinned_song;
  std::vector<std::unique_ptr<::tokuly::identity::v1::ProfileQaCard>> qa_cards;
  std::unique_ptr<::tokuly::identity::v1::ProfileFieldVisibility> visibility;
};

struct ProfileFieldVisibility {
  ::tokuly::common::v1::Visibility mbti{};
  ::tokuly::common::v1::Visibility blood_type{};
  ::tokuly::common::v1::Visibility pronouns{};
  ::tokuly::common::v1::Visibility zodiac{};
  ::tokuly::common::v1::Visibility oshi{};
  ::tokuly::common::v1::Visibility tags{};
  ::tokuly::common::v1::Visibility links{};
  ::tokuly::common::v1::Visibility long_bio{};
  ::tokuly::common::v1::Visibility pinned_song{};
};

struct ProfileLink {
  std::string id{};
  std::string title{};
  std::string url{};
  bool verified{};
  ::tokuly::Timestamp verified_at{};
};

struct ProfileLinkInput {
  std::string title{};
  std::string url{};
};

struct ProfileLinkList {
  std::vector<std::unique_ptr<::tokuly::identity::v1::ProfileLinkInput>> items;
};

struct ProfilePrompt {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> question;
  std::string group{};
  std::string emoji{};
};

struct ProfileQaCard {
  std::string id{};
  std::string prompt_id{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> question;
  std::string answer{};
  bool hidden{};
  std::unique_ptr<::tokuly::common::v1::AudienceRef> audience;
};

struct ProfileQaCardInput {
  std::string id{};
  std::string prompt_id{};
  std::string question{};
  std::string answer{};
  bool hidden{};
  std::unique_ptr<::tokuly::common::v1::AudienceRef> audience;
};

struct ProfileQaCardList {
  std::vector<std::unique_ptr<::tokuly::identity::v1::ProfileQaCardInput>> items;
};

struct ProfileStats {
  int32_t friend_count{};
  int32_t intro_count{};
  int64_t profile_view_count{};
  int32_t note_count{};
  int32_t bump_count{};
  double explored_percent{};
  int32_t visited_country_count{};
  int32_t stamp_pack_count{};
  int32_t days_since_joined{};
  int32_t follower_count{};
  int32_t following_count{};
};

struct ProfileTag {
  ::tokuly::identity::v1::ProfileTagCategory category{};
  std::string name{};
};

struct ProfileTagList {
  std::vector<std::unique_ptr<::tokuly::identity::v1::ProfileTag>> items;
};

struct ProfileTheme {
  std::string color{};
  ::tokuly::identity::v1::ProfileThemeStyle style{};
};

struct ProfileViewer {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::Timestamp viewed_at{};
};

struct RecheckProfileLinksRequest {
};

struct RecheckProfileLinksResponse {
};

struct RecordProfileViewRequest {
  std::string user_id{};
};

struct RecordProfileViewResponse {
};

struct RefreshTokenRequest {
  std::string refresh_token{};
};

struct RemoveDeviceAccountRequest {
  std::string session_id{};
  std::string refresh_token{};
};

struct RemoveDeviceAccountResponse {
};

struct RequestAccountDeletionRequest {
  std::string current_password{};
  std::string reason{};
};

struct RequestAccountDeletionResponse {
  ::tokuly::Timestamp deletion_scheduled_at{};
};

struct RequestDataExportRequest {
};

struct RequestDataExportResponse {
  std::string export_id{};
};

struct RequestEmailVerificationRequest {
};

struct RequestEmailVerificationResponse {
};

struct RequestPasswordResetRequest {
  std::string email{};
};

struct RequestPasswordResetResponse {
};

struct ResetPasswordRequest {
  std::string token{};
  std::string new_password{};
};

struct ResetPasswordResponse {
};

struct RevokeSessionRequest {
  std::string session_id{};
};

struct RevokeSessionResponse {
};

struct SearchUsersRequest {
  std::string query{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct SearchUsersResponse {
  std::vector<std::unique_ptr<::tokuly::identity::v1::UserSearchResult>> results;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct SecurityEvent {
  std::string id{};
  std::string type{};
  std::string ip{};
  std::string device_name{};
  std::string location{};
  ::tokuly::Timestamp created_at{};
};

struct Session {
  std::string id{};
  std::unique_ptr<::tokuly::identity::v1::ClientInfo> client;
  std::string ip{};
  std::string location{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp last_active_at{};
  bool current{};
  bool added_by_switch{};
  bool parked{};
  ::tokuly::Timestamp last_switched_at{};
};

struct SetBirthdateRequest {
  std::string birthdate{};
};

struct SetBirthdateResponse {
  std::unique_ptr<::tokuly::identity::v1::Me> me;
  std::unique_ptr<::tokuly::identity::v1::Settings> settings;
};

struct SetStatusRequest {
  std::string emoji{};
  std::string text{};
  int32_t expires_in_seconds{};
};

struct SetStatusResponse {
  std::unique_ptr<::tokuly::identity::v1::Status> status;
};

struct Settings {
  std::unique_ptr<::tokuly::identity::v1::PrivacySettings> privacy;
  std::unique_ptr<::tokuly::identity::v1::AppearanceSettings> appearance;
};

struct SignInRequest {
  std::string identifier{};
  std::string password{};
  std::string totp_code{};
  std::unique_ptr<::tokuly::identity::v1::ClientInfo> client;
  bool add_account{};
};

struct SignOutRequest {
  bool all_sessions{};
  bool all_accounts_on_device{};
  std::vector<std::string> parked_refresh_tokens;
};

struct SignOutResponse {
};

struct SignUpRequest {
  std::string email{};
  std::string password{};
  std::string handle{};
  std::string display_name{};
  std::string birthdate{};
  std::unique_ptr<::tokuly::identity::v1::ClientInfo> client;
  std::string invite_code{};
  bool accept_terms{};
  bool add_account{};
};

struct StartDeviceLoginRequest {
  std::unique_ptr<::tokuly::identity::v1::ClientInfo> client;
};

struct StartDeviceLoginResponse {
  std::string device_code{};
  std::string user_code{};
  std::string verification_url{};
  int32_t expires_in_seconds{};
  int32_t poll_interval_seconds{};
};

struct Status {
  std::string emoji{};
  std::string text{};
  ::tokuly::Timestamp expires_at{};
  ::tokuly::Timestamp set_at{};
};

struct SuggestProfileTagsRequest {
  ::tokuly::identity::v1::ProfileTagCategory category{};
  std::string query{};
};

struct SuggestProfileTagsResponse {
  std::vector<std::unique_ptr<::tokuly::identity::v1::TagSuggestion>> suggestions;
};

struct SwitchAccountRequest {
  std::string session_id{};
  std::string refresh_token{};
  std::string totp_code{};
};

struct TagSuggestion {
  std::string name{};
  int32_t count{};
};

struct ThemeColors {
struct LightEntry {
  std::string key{};
  std::string value{};
};

struct DarkEntry {
  std::string key{};
  std::string value{};
};

  std::map<std::string, std::string> light;
  std::map<std::string, std::string> dark;
};

struct UpdateProfileExtrasRequest {
  std::optional<std::string> mbti;
  std::optional<::tokuly::identity::v1::BloodType> blood_type;
  std::optional<std::string> pronouns;
  std::optional<std::string> long_bio;
  std::unique_ptr<::tokuly::identity::v1::ProfileTheme> theme;
  std::unique_ptr<::tokuly::identity::v1::ProfileFieldVisibility> visibility;
  std::unique_ptr<::tokuly::identity::v1::OshiList> oshi;
  std::unique_ptr<::tokuly::identity::v1::ProfileTagList> tags;
  std::unique_ptr<::tokuly::identity::v1::ProfileLinkList> links;
  std::unique_ptr<::tokuly::identity::v1::ProfileQaCardList> qa_cards;
};

struct UpdateProfileExtrasResponse {
  std::unique_ptr<::tokuly::identity::v1::ProfileExtras> extras;
};

struct UpdateProfileRequest {
  std::optional<std::string> display_name;
  std::optional<std::string> handle;
  std::optional<std::string> bio;
  std::optional<std::string> avatar_asset_id;
  std::optional<std::string> avatar_video_asset_id;
  std::optional<std::string> banner_asset_id;
  std::optional<std::string> locale;
  std::optional<std::string> time_zone;
  std::optional<std::string> school_name;
};

struct UpdateProfileResponse {
  std::unique_ptr<::tokuly::identity::v1::Me> me;
};

struct UpdateSettingsRequest {
  std::unique_ptr<::tokuly::identity::v1::PrivacySettings> privacy;
  std::unique_ptr<::tokuly::identity::v1::AppearanceSettings> appearance;
};

struct UpdateSettingsResponse {
  std::unique_ptr<::tokuly::identity::v1::Settings> settings;
};

struct UserSearchResult {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::identity::v1::Relationship relationship{};
  int32_t mutual_friend_count{};
  bool bot{};
};

struct VerifyEmailRequest {
  std::string token{};
};

struct VerifyEmailResponse {
  bool email_change_reverted{};
};

inline ::tokuly::Json toJsonValue(::tokuly::identity::v1::Audience value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Audience& out);
inline ::tokuly::Json toJsonValue(::tokuly::identity::v1::BloodType value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BloodType& out);
inline ::tokuly::Json toJsonValue(::tokuly::identity::v1::DeviceLoginStatus value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeviceLoginStatus& out);
inline ::tokuly::Json toJsonValue(::tokuly::identity::v1::ProfileTagCategory value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileTagCategory& out);
inline ::tokuly::Json toJsonValue(::tokuly::identity::v1::ProfileThemeStyle value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileThemeStyle& out);
inline ::tokuly::Json toJsonValue(::tokuly::identity::v1::Relationship value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Relationship& out);
inline ::tokuly::Json toJsonValue(::tokuly::identity::v1::Zodiac value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Zodiac& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::AppearanceSettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::AppearanceSettings& out);
inline bool operator==(const ::tokuly::identity::v1::AppearanceSettings& a, const ::tokuly::identity::v1::AppearanceSettings& b);
inline bool operator!=(const ::tokuly::identity::v1::AppearanceSettings& a, const ::tokuly::identity::v1::AppearanceSettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ApproveDeviceLoginRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ApproveDeviceLoginRequest& out);
inline bool operator==(const ::tokuly::identity::v1::ApproveDeviceLoginRequest& a, const ::tokuly::identity::v1::ApproveDeviceLoginRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::ApproveDeviceLoginRequest& a, const ::tokuly::identity::v1::ApproveDeviceLoginRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ApproveDeviceLoginResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ApproveDeviceLoginResponse& out);
inline bool operator==(const ::tokuly::identity::v1::ApproveDeviceLoginResponse& a, const ::tokuly::identity::v1::ApproveDeviceLoginResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::ApproveDeviceLoginResponse& a, const ::tokuly::identity::v1::ApproveDeviceLoginResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::AuthCapabilities& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::AuthCapabilities& out);
inline bool operator==(const ::tokuly::identity::v1::AuthCapabilities& a, const ::tokuly::identity::v1::AuthCapabilities& b);
inline bool operator!=(const ::tokuly::identity::v1::AuthCapabilities& a, const ::tokuly::identity::v1::AuthCapabilities& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::AuthResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::AuthResponse& out);
inline bool operator==(const ::tokuly::identity::v1::AuthResponse& a, const ::tokuly::identity::v1::AuthResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::AuthResponse& a, const ::tokuly::identity::v1::AuthResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BatchGetUsersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BatchGetUsersRequest& out);
inline bool operator==(const ::tokuly::identity::v1::BatchGetUsersRequest& a, const ::tokuly::identity::v1::BatchGetUsersRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::BatchGetUsersRequest& a, const ::tokuly::identity::v1::BatchGetUsersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BatchGetUsersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BatchGetUsersResponse& out);
inline bool operator==(const ::tokuly::identity::v1::BatchGetUsersResponse& a, const ::tokuly::identity::v1::BatchGetUsersResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::BatchGetUsersResponse& a, const ::tokuly::identity::v1::BatchGetUsersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginConnectionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginConnectionRequest& out);
inline bool operator==(const ::tokuly::identity::v1::BeginConnectionRequest& a, const ::tokuly::identity::v1::BeginConnectionRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::BeginConnectionRequest& a, const ::tokuly::identity::v1::BeginConnectionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginConnectionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginConnectionResponse& out);
inline bool operator==(const ::tokuly::identity::v1::BeginConnectionResponse& a, const ::tokuly::identity::v1::BeginConnectionResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::BeginConnectionResponse& a, const ::tokuly::identity::v1::BeginConnectionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginPasskeyRegistrationRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginPasskeyRegistrationRequest& out);
inline bool operator==(const ::tokuly::identity::v1::BeginPasskeyRegistrationRequest& a, const ::tokuly::identity::v1::BeginPasskeyRegistrationRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::BeginPasskeyRegistrationRequest& a, const ::tokuly::identity::v1::BeginPasskeyRegistrationRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginPasskeyRegistrationResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginPasskeyRegistrationResponse& out);
inline bool operator==(const ::tokuly::identity::v1::BeginPasskeyRegistrationResponse& a, const ::tokuly::identity::v1::BeginPasskeyRegistrationResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::BeginPasskeyRegistrationResponse& a, const ::tokuly::identity::v1::BeginPasskeyRegistrationResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginPasskeySignInRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginPasskeySignInRequest& out);
inline bool operator==(const ::tokuly::identity::v1::BeginPasskeySignInRequest& a, const ::tokuly::identity::v1::BeginPasskeySignInRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::BeginPasskeySignInRequest& a, const ::tokuly::identity::v1::BeginPasskeySignInRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginPasskeySignInResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginPasskeySignInResponse& out);
inline bool operator==(const ::tokuly::identity::v1::BeginPasskeySignInResponse& a, const ::tokuly::identity::v1::BeginPasskeySignInResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::BeginPasskeySignInResponse& a, const ::tokuly::identity::v1::BeginPasskeySignInResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginTotpSetupRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginTotpSetupRequest& out);
inline bool operator==(const ::tokuly::identity::v1::BeginTotpSetupRequest& a, const ::tokuly::identity::v1::BeginTotpSetupRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::BeginTotpSetupRequest& a, const ::tokuly::identity::v1::BeginTotpSetupRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginTotpSetupResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginTotpSetupResponse& out);
inline bool operator==(const ::tokuly::identity::v1::BeginTotpSetupResponse& a, const ::tokuly::identity::v1::BeginTotpSetupResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::BeginTotpSetupResponse& a, const ::tokuly::identity::v1::BeginTotpSetupResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BirthdayView& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BirthdayView& out);
inline bool operator==(const ::tokuly::identity::v1::BirthdayView& a, const ::tokuly::identity::v1::BirthdayView& b);
inline bool operator!=(const ::tokuly::identity::v1::BirthdayView& a, const ::tokuly::identity::v1::BirthdayView& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::CancelAccountDeletionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::CancelAccountDeletionRequest& out);
inline bool operator==(const ::tokuly::identity::v1::CancelAccountDeletionRequest& a, const ::tokuly::identity::v1::CancelAccountDeletionRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::CancelAccountDeletionRequest& a, const ::tokuly::identity::v1::CancelAccountDeletionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::CancelAccountDeletionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::CancelAccountDeletionResponse& out);
inline bool operator==(const ::tokuly::identity::v1::CancelAccountDeletionResponse& a, const ::tokuly::identity::v1::CancelAccountDeletionResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::CancelAccountDeletionResponse& a, const ::tokuly::identity::v1::CancelAccountDeletionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ChangeEmailRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ChangeEmailRequest& out);
inline bool operator==(const ::tokuly::identity::v1::ChangeEmailRequest& a, const ::tokuly::identity::v1::ChangeEmailRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::ChangeEmailRequest& a, const ::tokuly::identity::v1::ChangeEmailRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ChangeEmailResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ChangeEmailResponse& out);
inline bool operator==(const ::tokuly::identity::v1::ChangeEmailResponse& a, const ::tokuly::identity::v1::ChangeEmailResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::ChangeEmailResponse& a, const ::tokuly::identity::v1::ChangeEmailResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ChangePasswordRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ChangePasswordRequest& out);
inline bool operator==(const ::tokuly::identity::v1::ChangePasswordRequest& a, const ::tokuly::identity::v1::ChangePasswordRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::ChangePasswordRequest& a, const ::tokuly::identity::v1::ChangePasswordRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ChangePasswordResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ChangePasswordResponse& out);
inline bool operator==(const ::tokuly::identity::v1::ChangePasswordResponse& a, const ::tokuly::identity::v1::ChangePasswordResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::ChangePasswordResponse& a, const ::tokuly::identity::v1::ChangePasswordResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::CheckHandleRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::CheckHandleRequest& out);
inline bool operator==(const ::tokuly::identity::v1::CheckHandleRequest& a, const ::tokuly::identity::v1::CheckHandleRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::CheckHandleRequest& a, const ::tokuly::identity::v1::CheckHandleRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::CheckHandleResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::CheckHandleResponse& out);
inline bool operator==(const ::tokuly::identity::v1::CheckHandleResponse& a, const ::tokuly::identity::v1::CheckHandleResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::CheckHandleResponse& a, const ::tokuly::identity::v1::CheckHandleResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ClientInfo& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ClientInfo& out);
inline bool operator==(const ::tokuly::identity::v1::ClientInfo& a, const ::tokuly::identity::v1::ClientInfo& b);
inline bool operator!=(const ::tokuly::identity::v1::ClientInfo& a, const ::tokuly::identity::v1::ClientInfo& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Connection& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Connection& out);
inline bool operator==(const ::tokuly::identity::v1::Connection& a, const ::tokuly::identity::v1::Connection& b);
inline bool operator!=(const ::tokuly::identity::v1::Connection& a, const ::tokuly::identity::v1::Connection& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::CreateWebHandoffRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::CreateWebHandoffRequest& out);
inline bool operator==(const ::tokuly::identity::v1::CreateWebHandoffRequest& a, const ::tokuly::identity::v1::CreateWebHandoffRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::CreateWebHandoffRequest& a, const ::tokuly::identity::v1::CreateWebHandoffRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::CreateWebHandoffResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::CreateWebHandoffResponse& out);
inline bool operator==(const ::tokuly::identity::v1::CreateWebHandoffResponse& a, const ::tokuly::identity::v1::CreateWebHandoffResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::CreateWebHandoffResponse& a, const ::tokuly::identity::v1::CreateWebHandoffResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeckColumn& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeckColumn& out);
inline bool operator==(const ::tokuly::identity::v1::DeckColumn& a, const ::tokuly::identity::v1::DeckColumn& b);
inline bool operator!=(const ::tokuly::identity::v1::DeckColumn& a, const ::tokuly::identity::v1::DeckColumn& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeckColumn::ParamsEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeckColumn::ParamsEntry& out);
inline bool operator==(const ::tokuly::identity::v1::DeckColumn::ParamsEntry& a, const ::tokuly::identity::v1::DeckColumn::ParamsEntry& b);
inline bool operator!=(const ::tokuly::identity::v1::DeckColumn::ParamsEntry& a, const ::tokuly::identity::v1::DeckColumn::ParamsEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeckLayout& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeckLayout& out);
inline bool operator==(const ::tokuly::identity::v1::DeckLayout& a, const ::tokuly::identity::v1::DeckLayout& b);
inline bool operator!=(const ::tokuly::identity::v1::DeckLayout& a, const ::tokuly::identity::v1::DeckLayout& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeleteConnectionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeleteConnectionRequest& out);
inline bool operator==(const ::tokuly::identity::v1::DeleteConnectionRequest& a, const ::tokuly::identity::v1::DeleteConnectionRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::DeleteConnectionRequest& a, const ::tokuly::identity::v1::DeleteConnectionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeleteConnectionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeleteConnectionResponse& out);
inline bool operator==(const ::tokuly::identity::v1::DeleteConnectionResponse& a, const ::tokuly::identity::v1::DeleteConnectionResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::DeleteConnectionResponse& a, const ::tokuly::identity::v1::DeleteConnectionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeletePasskeyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeletePasskeyRequest& out);
inline bool operator==(const ::tokuly::identity::v1::DeletePasskeyRequest& a, const ::tokuly::identity::v1::DeletePasskeyRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::DeletePasskeyRequest& a, const ::tokuly::identity::v1::DeletePasskeyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeletePasskeyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeletePasskeyResponse& out);
inline bool operator==(const ::tokuly::identity::v1::DeletePasskeyResponse& a, const ::tokuly::identity::v1::DeletePasskeyResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::DeletePasskeyResponse& a, const ::tokuly::identity::v1::DeletePasskeyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeviceAccount& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeviceAccount& out);
inline bool operator==(const ::tokuly::identity::v1::DeviceAccount& a, const ::tokuly::identity::v1::DeviceAccount& b);
inline bool operator!=(const ::tokuly::identity::v1::DeviceAccount& a, const ::tokuly::identity::v1::DeviceAccount& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DisableTotpRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DisableTotpRequest& out);
inline bool operator==(const ::tokuly::identity::v1::DisableTotpRequest& a, const ::tokuly::identity::v1::DisableTotpRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::DisableTotpRequest& a, const ::tokuly::identity::v1::DisableTotpRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DisableTotpResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DisableTotpResponse& out);
inline bool operator==(const ::tokuly::identity::v1::DisableTotpResponse& a, const ::tokuly::identity::v1::DisableTotpResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::DisableTotpResponse& a, const ::tokuly::identity::v1::DisableTotpResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::EnableTotpRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::EnableTotpRequest& out);
inline bool operator==(const ::tokuly::identity::v1::EnableTotpRequest& a, const ::tokuly::identity::v1::EnableTotpRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::EnableTotpRequest& a, const ::tokuly::identity::v1::EnableTotpRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::EnableTotpResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::EnableTotpResponse& out);
inline bool operator==(const ::tokuly::identity::v1::EnableTotpResponse& a, const ::tokuly::identity::v1::EnableTotpResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::EnableTotpResponse& a, const ::tokuly::identity::v1::EnableTotpResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::FinishConnectionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::FinishConnectionRequest& out);
inline bool operator==(const ::tokuly::identity::v1::FinishConnectionRequest& a, const ::tokuly::identity::v1::FinishConnectionRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::FinishConnectionRequest& a, const ::tokuly::identity::v1::FinishConnectionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::FinishConnectionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::FinishConnectionResponse& out);
inline bool operator==(const ::tokuly::identity::v1::FinishConnectionResponse& a, const ::tokuly::identity::v1::FinishConnectionResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::FinishConnectionResponse& a, const ::tokuly::identity::v1::FinishConnectionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::FinishPasskeyRegistrationRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::FinishPasskeyRegistrationRequest& out);
inline bool operator==(const ::tokuly::identity::v1::FinishPasskeyRegistrationRequest& a, const ::tokuly::identity::v1::FinishPasskeyRegistrationRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::FinishPasskeyRegistrationRequest& a, const ::tokuly::identity::v1::FinishPasskeyRegistrationRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::FinishPasskeyRegistrationResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::FinishPasskeyRegistrationResponse& out);
inline bool operator==(const ::tokuly::identity::v1::FinishPasskeyRegistrationResponse& a, const ::tokuly::identity::v1::FinishPasskeyRegistrationResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::FinishPasskeyRegistrationResponse& a, const ::tokuly::identity::v1::FinishPasskeyRegistrationResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::FinishPasskeySignInRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::FinishPasskeySignInRequest& out);
inline bool operator==(const ::tokuly::identity::v1::FinishPasskeySignInRequest& a, const ::tokuly::identity::v1::FinishPasskeySignInRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::FinishPasskeySignInRequest& a, const ::tokuly::identity::v1::FinishPasskeySignInRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetAuthCapabilitiesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetAuthCapabilitiesRequest& out);
inline bool operator==(const ::tokuly::identity::v1::GetAuthCapabilitiesRequest& a, const ::tokuly::identity::v1::GetAuthCapabilitiesRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::GetAuthCapabilitiesRequest& a, const ::tokuly::identity::v1::GetAuthCapabilitiesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetAuthCapabilitiesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetAuthCapabilitiesResponse& out);
inline bool operator==(const ::tokuly::identity::v1::GetAuthCapabilitiesResponse& a, const ::tokuly::identity::v1::GetAuthCapabilitiesResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::GetAuthCapabilitiesResponse& a, const ::tokuly::identity::v1::GetAuthCapabilitiesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetDeviceLoginRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetDeviceLoginRequest& out);
inline bool operator==(const ::tokuly::identity::v1::GetDeviceLoginRequest& a, const ::tokuly::identity::v1::GetDeviceLoginRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::GetDeviceLoginRequest& a, const ::tokuly::identity::v1::GetDeviceLoginRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetDeviceLoginResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetDeviceLoginResponse& out);
inline bool operator==(const ::tokuly::identity::v1::GetDeviceLoginResponse& a, const ::tokuly::identity::v1::GetDeviceLoginResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::GetDeviceLoginResponse& a, const ::tokuly::identity::v1::GetDeviceLoginResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetMeRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetMeRequest& out);
inline bool operator==(const ::tokuly::identity::v1::GetMeRequest& a, const ::tokuly::identity::v1::GetMeRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::GetMeRequest& a, const ::tokuly::identity::v1::GetMeRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetMeResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetMeResponse& out);
inline bool operator==(const ::tokuly::identity::v1::GetMeResponse& a, const ::tokuly::identity::v1::GetMeResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::GetMeResponse& a, const ::tokuly::identity::v1::GetMeResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetProfileRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetProfileRequest& out);
inline bool operator==(const ::tokuly::identity::v1::GetProfileRequest& a, const ::tokuly::identity::v1::GetProfileRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::GetProfileRequest& a, const ::tokuly::identity::v1::GetProfileRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetProfileResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetProfileResponse& out);
inline bool operator==(const ::tokuly::identity::v1::GetProfileResponse& a, const ::tokuly::identity::v1::GetProfileResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::GetProfileResponse& a, const ::tokuly::identity::v1::GetProfileResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetProfileViewsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetProfileViewsRequest& out);
inline bool operator==(const ::tokuly::identity::v1::GetProfileViewsRequest& a, const ::tokuly::identity::v1::GetProfileViewsRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::GetProfileViewsRequest& a, const ::tokuly::identity::v1::GetProfileViewsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetProfileViewsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetProfileViewsResponse& out);
inline bool operator==(const ::tokuly::identity::v1::GetProfileViewsResponse& a, const ::tokuly::identity::v1::GetProfileViewsResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::GetProfileViewsResponse& a, const ::tokuly::identity::v1::GetProfileViewsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetSettingsRequest& out);
inline bool operator==(const ::tokuly::identity::v1::GetSettingsRequest& a, const ::tokuly::identity::v1::GetSettingsRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::GetSettingsRequest& a, const ::tokuly::identity::v1::GetSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetSettingsResponse& out);
inline bool operator==(const ::tokuly::identity::v1::GetSettingsResponse& a, const ::tokuly::identity::v1::GetSettingsResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::GetSettingsResponse& a, const ::tokuly::identity::v1::GetSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListConnectionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListConnectionsRequest& out);
inline bool operator==(const ::tokuly::identity::v1::ListConnectionsRequest& a, const ::tokuly::identity::v1::ListConnectionsRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::ListConnectionsRequest& a, const ::tokuly::identity::v1::ListConnectionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListConnectionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListConnectionsResponse& out);
inline bool operator==(const ::tokuly::identity::v1::ListConnectionsResponse& a, const ::tokuly::identity::v1::ListConnectionsResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::ListConnectionsResponse& a, const ::tokuly::identity::v1::ListConnectionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListDeviceAccountsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListDeviceAccountsRequest& out);
inline bool operator==(const ::tokuly::identity::v1::ListDeviceAccountsRequest& a, const ::tokuly::identity::v1::ListDeviceAccountsRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::ListDeviceAccountsRequest& a, const ::tokuly::identity::v1::ListDeviceAccountsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListDeviceAccountsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListDeviceAccountsResponse& out);
inline bool operator==(const ::tokuly::identity::v1::ListDeviceAccountsResponse& a, const ::tokuly::identity::v1::ListDeviceAccountsResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::ListDeviceAccountsResponse& a, const ::tokuly::identity::v1::ListDeviceAccountsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListPasskeysRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListPasskeysRequest& out);
inline bool operator==(const ::tokuly::identity::v1::ListPasskeysRequest& a, const ::tokuly::identity::v1::ListPasskeysRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::ListPasskeysRequest& a, const ::tokuly::identity::v1::ListPasskeysRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListPasskeysResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListPasskeysResponse& out);
inline bool operator==(const ::tokuly::identity::v1::ListPasskeysResponse& a, const ::tokuly::identity::v1::ListPasskeysResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::ListPasskeysResponse& a, const ::tokuly::identity::v1::ListPasskeysResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListProfilePromptsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListProfilePromptsRequest& out);
inline bool operator==(const ::tokuly::identity::v1::ListProfilePromptsRequest& a, const ::tokuly::identity::v1::ListProfilePromptsRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::ListProfilePromptsRequest& a, const ::tokuly::identity::v1::ListProfilePromptsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListProfilePromptsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListProfilePromptsResponse& out);
inline bool operator==(const ::tokuly::identity::v1::ListProfilePromptsResponse& a, const ::tokuly::identity::v1::ListProfilePromptsResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::ListProfilePromptsResponse& a, const ::tokuly::identity::v1::ListProfilePromptsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListSecurityEventsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListSecurityEventsRequest& out);
inline bool operator==(const ::tokuly::identity::v1::ListSecurityEventsRequest& a, const ::tokuly::identity::v1::ListSecurityEventsRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::ListSecurityEventsRequest& a, const ::tokuly::identity::v1::ListSecurityEventsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListSecurityEventsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListSecurityEventsResponse& out);
inline bool operator==(const ::tokuly::identity::v1::ListSecurityEventsResponse& a, const ::tokuly::identity::v1::ListSecurityEventsResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::ListSecurityEventsResponse& a, const ::tokuly::identity::v1::ListSecurityEventsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListSessionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListSessionsRequest& out);
inline bool operator==(const ::tokuly::identity::v1::ListSessionsRequest& a, const ::tokuly::identity::v1::ListSessionsRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::ListSessionsRequest& a, const ::tokuly::identity::v1::ListSessionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListSessionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListSessionsResponse& out);
inline bool operator==(const ::tokuly::identity::v1::ListSessionsResponse& a, const ::tokuly::identity::v1::ListSessionsResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::ListSessionsResponse& a, const ::tokuly::identity::v1::ListSessionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Me& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Me& out);
inline bool operator==(const ::tokuly::identity::v1::Me& a, const ::tokuly::identity::v1::Me& b);
inline bool operator!=(const ::tokuly::identity::v1::Me& a, const ::tokuly::identity::v1::Me& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Me::FeaturesEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Me::FeaturesEntry& out);
inline bool operator==(const ::tokuly::identity::v1::Me::FeaturesEntry& a, const ::tokuly::identity::v1::Me::FeaturesEntry& b);
inline bool operator!=(const ::tokuly::identity::v1::Me::FeaturesEntry& a, const ::tokuly::identity::v1::Me::FeaturesEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::NowPlaying& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::NowPlaying& out);
inline bool operator==(const ::tokuly::identity::v1::NowPlaying& a, const ::tokuly::identity::v1::NowPlaying& b);
inline bool operator!=(const ::tokuly::identity::v1::NowPlaying& a, const ::tokuly::identity::v1::NowPlaying& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Oshi& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Oshi& out);
inline bool operator==(const ::tokuly::identity::v1::Oshi& a, const ::tokuly::identity::v1::Oshi& b);
inline bool operator!=(const ::tokuly::identity::v1::Oshi& a, const ::tokuly::identity::v1::Oshi& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::OshiInput& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::OshiInput& out);
inline bool operator==(const ::tokuly::identity::v1::OshiInput& a, const ::tokuly::identity::v1::OshiInput& b);
inline bool operator!=(const ::tokuly::identity::v1::OshiInput& a, const ::tokuly::identity::v1::OshiInput& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::OshiList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::OshiList& out);
inline bool operator==(const ::tokuly::identity::v1::OshiList& a, const ::tokuly::identity::v1::OshiList& b);
inline bool operator!=(const ::tokuly::identity::v1::OshiList& a, const ::tokuly::identity::v1::OshiList& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Passkey& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Passkey& out);
inline bool operator==(const ::tokuly::identity::v1::Passkey& a, const ::tokuly::identity::v1::Passkey& b);
inline bool operator!=(const ::tokuly::identity::v1::Passkey& a, const ::tokuly::identity::v1::Passkey& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::PinSongRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::PinSongRequest& out);
inline bool operator==(const ::tokuly::identity::v1::PinSongRequest& a, const ::tokuly::identity::v1::PinSongRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::PinSongRequest& a, const ::tokuly::identity::v1::PinSongRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::PinSongResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::PinSongResponse& out);
inline bool operator==(const ::tokuly::identity::v1::PinSongResponse& a, const ::tokuly::identity::v1::PinSongResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::PinSongResponse& a, const ::tokuly::identity::v1::PinSongResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::PinnedSong& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::PinnedSong& out);
inline bool operator==(const ::tokuly::identity::v1::PinnedSong& a, const ::tokuly::identity::v1::PinnedSong& b);
inline bool operator!=(const ::tokuly::identity::v1::PinnedSong& a, const ::tokuly::identity::v1::PinnedSong& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::PollDeviceLoginRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::PollDeviceLoginRequest& out);
inline bool operator==(const ::tokuly::identity::v1::PollDeviceLoginRequest& a, const ::tokuly::identity::v1::PollDeviceLoginRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::PollDeviceLoginRequest& a, const ::tokuly::identity::v1::PollDeviceLoginRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::PollDeviceLoginResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::PollDeviceLoginResponse& out);
inline bool operator==(const ::tokuly::identity::v1::PollDeviceLoginResponse& a, const ::tokuly::identity::v1::PollDeviceLoginResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::PollDeviceLoginResponse& a, const ::tokuly::identity::v1::PollDeviceLoginResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::PrivacySettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::PrivacySettings& out);
inline bool operator==(const ::tokuly::identity::v1::PrivacySettings& a, const ::tokuly::identity::v1::PrivacySettings& b);
inline bool operator!=(const ::tokuly::identity::v1::PrivacySettings& a, const ::tokuly::identity::v1::PrivacySettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Profile& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Profile& out);
inline bool operator==(const ::tokuly::identity::v1::Profile& a, const ::tokuly::identity::v1::Profile& b);
inline bool operator!=(const ::tokuly::identity::v1::Profile& a, const ::tokuly::identity::v1::Profile& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileCard& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileCard& out);
inline bool operator==(const ::tokuly::identity::v1::ProfileCard& a, const ::tokuly::identity::v1::ProfileCard& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfileCard& a, const ::tokuly::identity::v1::ProfileCard& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileCard::DataEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileCard::DataEntry& out);
inline bool operator==(const ::tokuly::identity::v1::ProfileCard::DataEntry& a, const ::tokuly::identity::v1::ProfileCard::DataEntry& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfileCard::DataEntry& a, const ::tokuly::identity::v1::ProfileCard::DataEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileExtras& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileExtras& out);
inline bool operator==(const ::tokuly::identity::v1::ProfileExtras& a, const ::tokuly::identity::v1::ProfileExtras& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfileExtras& a, const ::tokuly::identity::v1::ProfileExtras& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileFieldVisibility& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileFieldVisibility& out);
inline bool operator==(const ::tokuly::identity::v1::ProfileFieldVisibility& a, const ::tokuly::identity::v1::ProfileFieldVisibility& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfileFieldVisibility& a, const ::tokuly::identity::v1::ProfileFieldVisibility& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileLink& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileLink& out);
inline bool operator==(const ::tokuly::identity::v1::ProfileLink& a, const ::tokuly::identity::v1::ProfileLink& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfileLink& a, const ::tokuly::identity::v1::ProfileLink& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileLinkInput& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileLinkInput& out);
inline bool operator==(const ::tokuly::identity::v1::ProfileLinkInput& a, const ::tokuly::identity::v1::ProfileLinkInput& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfileLinkInput& a, const ::tokuly::identity::v1::ProfileLinkInput& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileLinkList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileLinkList& out);
inline bool operator==(const ::tokuly::identity::v1::ProfileLinkList& a, const ::tokuly::identity::v1::ProfileLinkList& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfileLinkList& a, const ::tokuly::identity::v1::ProfileLinkList& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfilePrompt& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfilePrompt& out);
inline bool operator==(const ::tokuly::identity::v1::ProfilePrompt& a, const ::tokuly::identity::v1::ProfilePrompt& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfilePrompt& a, const ::tokuly::identity::v1::ProfilePrompt& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileQaCard& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileQaCard& out);
inline bool operator==(const ::tokuly::identity::v1::ProfileQaCard& a, const ::tokuly::identity::v1::ProfileQaCard& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfileQaCard& a, const ::tokuly::identity::v1::ProfileQaCard& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileQaCardInput& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileQaCardInput& out);
inline bool operator==(const ::tokuly::identity::v1::ProfileQaCardInput& a, const ::tokuly::identity::v1::ProfileQaCardInput& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfileQaCardInput& a, const ::tokuly::identity::v1::ProfileQaCardInput& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileQaCardList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileQaCardList& out);
inline bool operator==(const ::tokuly::identity::v1::ProfileQaCardList& a, const ::tokuly::identity::v1::ProfileQaCardList& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfileQaCardList& a, const ::tokuly::identity::v1::ProfileQaCardList& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileStats& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileStats& out);
inline bool operator==(const ::tokuly::identity::v1::ProfileStats& a, const ::tokuly::identity::v1::ProfileStats& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfileStats& a, const ::tokuly::identity::v1::ProfileStats& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileTag& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileTag& out);
inline bool operator==(const ::tokuly::identity::v1::ProfileTag& a, const ::tokuly::identity::v1::ProfileTag& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfileTag& a, const ::tokuly::identity::v1::ProfileTag& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileTagList& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileTagList& out);
inline bool operator==(const ::tokuly::identity::v1::ProfileTagList& a, const ::tokuly::identity::v1::ProfileTagList& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfileTagList& a, const ::tokuly::identity::v1::ProfileTagList& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileTheme& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileTheme& out);
inline bool operator==(const ::tokuly::identity::v1::ProfileTheme& a, const ::tokuly::identity::v1::ProfileTheme& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfileTheme& a, const ::tokuly::identity::v1::ProfileTheme& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileViewer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileViewer& out);
inline bool operator==(const ::tokuly::identity::v1::ProfileViewer& a, const ::tokuly::identity::v1::ProfileViewer& b);
inline bool operator!=(const ::tokuly::identity::v1::ProfileViewer& a, const ::tokuly::identity::v1::ProfileViewer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RecheckProfileLinksRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RecheckProfileLinksRequest& out);
inline bool operator==(const ::tokuly::identity::v1::RecheckProfileLinksRequest& a, const ::tokuly::identity::v1::RecheckProfileLinksRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::RecheckProfileLinksRequest& a, const ::tokuly::identity::v1::RecheckProfileLinksRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RecheckProfileLinksResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RecheckProfileLinksResponse& out);
inline bool operator==(const ::tokuly::identity::v1::RecheckProfileLinksResponse& a, const ::tokuly::identity::v1::RecheckProfileLinksResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::RecheckProfileLinksResponse& a, const ::tokuly::identity::v1::RecheckProfileLinksResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RecordProfileViewRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RecordProfileViewRequest& out);
inline bool operator==(const ::tokuly::identity::v1::RecordProfileViewRequest& a, const ::tokuly::identity::v1::RecordProfileViewRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::RecordProfileViewRequest& a, const ::tokuly::identity::v1::RecordProfileViewRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RecordProfileViewResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RecordProfileViewResponse& out);
inline bool operator==(const ::tokuly::identity::v1::RecordProfileViewResponse& a, const ::tokuly::identity::v1::RecordProfileViewResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::RecordProfileViewResponse& a, const ::tokuly::identity::v1::RecordProfileViewResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RefreshTokenRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RefreshTokenRequest& out);
inline bool operator==(const ::tokuly::identity::v1::RefreshTokenRequest& a, const ::tokuly::identity::v1::RefreshTokenRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::RefreshTokenRequest& a, const ::tokuly::identity::v1::RefreshTokenRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RemoveDeviceAccountRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RemoveDeviceAccountRequest& out);
inline bool operator==(const ::tokuly::identity::v1::RemoveDeviceAccountRequest& a, const ::tokuly::identity::v1::RemoveDeviceAccountRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::RemoveDeviceAccountRequest& a, const ::tokuly::identity::v1::RemoveDeviceAccountRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RemoveDeviceAccountResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RemoveDeviceAccountResponse& out);
inline bool operator==(const ::tokuly::identity::v1::RemoveDeviceAccountResponse& a, const ::tokuly::identity::v1::RemoveDeviceAccountResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::RemoveDeviceAccountResponse& a, const ::tokuly::identity::v1::RemoveDeviceAccountResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestAccountDeletionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestAccountDeletionRequest& out);
inline bool operator==(const ::tokuly::identity::v1::RequestAccountDeletionRequest& a, const ::tokuly::identity::v1::RequestAccountDeletionRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::RequestAccountDeletionRequest& a, const ::tokuly::identity::v1::RequestAccountDeletionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestAccountDeletionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestAccountDeletionResponse& out);
inline bool operator==(const ::tokuly::identity::v1::RequestAccountDeletionResponse& a, const ::tokuly::identity::v1::RequestAccountDeletionResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::RequestAccountDeletionResponse& a, const ::tokuly::identity::v1::RequestAccountDeletionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestDataExportRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestDataExportRequest& out);
inline bool operator==(const ::tokuly::identity::v1::RequestDataExportRequest& a, const ::tokuly::identity::v1::RequestDataExportRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::RequestDataExportRequest& a, const ::tokuly::identity::v1::RequestDataExportRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestDataExportResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestDataExportResponse& out);
inline bool operator==(const ::tokuly::identity::v1::RequestDataExportResponse& a, const ::tokuly::identity::v1::RequestDataExportResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::RequestDataExportResponse& a, const ::tokuly::identity::v1::RequestDataExportResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestEmailVerificationRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestEmailVerificationRequest& out);
inline bool operator==(const ::tokuly::identity::v1::RequestEmailVerificationRequest& a, const ::tokuly::identity::v1::RequestEmailVerificationRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::RequestEmailVerificationRequest& a, const ::tokuly::identity::v1::RequestEmailVerificationRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestEmailVerificationResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestEmailVerificationResponse& out);
inline bool operator==(const ::tokuly::identity::v1::RequestEmailVerificationResponse& a, const ::tokuly::identity::v1::RequestEmailVerificationResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::RequestEmailVerificationResponse& a, const ::tokuly::identity::v1::RequestEmailVerificationResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestPasswordResetRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestPasswordResetRequest& out);
inline bool operator==(const ::tokuly::identity::v1::RequestPasswordResetRequest& a, const ::tokuly::identity::v1::RequestPasswordResetRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::RequestPasswordResetRequest& a, const ::tokuly::identity::v1::RequestPasswordResetRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestPasswordResetResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestPasswordResetResponse& out);
inline bool operator==(const ::tokuly::identity::v1::RequestPasswordResetResponse& a, const ::tokuly::identity::v1::RequestPasswordResetResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::RequestPasswordResetResponse& a, const ::tokuly::identity::v1::RequestPasswordResetResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ResetPasswordRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ResetPasswordRequest& out);
inline bool operator==(const ::tokuly::identity::v1::ResetPasswordRequest& a, const ::tokuly::identity::v1::ResetPasswordRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::ResetPasswordRequest& a, const ::tokuly::identity::v1::ResetPasswordRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ResetPasswordResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ResetPasswordResponse& out);
inline bool operator==(const ::tokuly::identity::v1::ResetPasswordResponse& a, const ::tokuly::identity::v1::ResetPasswordResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::ResetPasswordResponse& a, const ::tokuly::identity::v1::ResetPasswordResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RevokeSessionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RevokeSessionRequest& out);
inline bool operator==(const ::tokuly::identity::v1::RevokeSessionRequest& a, const ::tokuly::identity::v1::RevokeSessionRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::RevokeSessionRequest& a, const ::tokuly::identity::v1::RevokeSessionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RevokeSessionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RevokeSessionResponse& out);
inline bool operator==(const ::tokuly::identity::v1::RevokeSessionResponse& a, const ::tokuly::identity::v1::RevokeSessionResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::RevokeSessionResponse& a, const ::tokuly::identity::v1::RevokeSessionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SearchUsersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SearchUsersRequest& out);
inline bool operator==(const ::tokuly::identity::v1::SearchUsersRequest& a, const ::tokuly::identity::v1::SearchUsersRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::SearchUsersRequest& a, const ::tokuly::identity::v1::SearchUsersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SearchUsersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SearchUsersResponse& out);
inline bool operator==(const ::tokuly::identity::v1::SearchUsersResponse& a, const ::tokuly::identity::v1::SearchUsersResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::SearchUsersResponse& a, const ::tokuly::identity::v1::SearchUsersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SecurityEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SecurityEvent& out);
inline bool operator==(const ::tokuly::identity::v1::SecurityEvent& a, const ::tokuly::identity::v1::SecurityEvent& b);
inline bool operator!=(const ::tokuly::identity::v1::SecurityEvent& a, const ::tokuly::identity::v1::SecurityEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Session& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Session& out);
inline bool operator==(const ::tokuly::identity::v1::Session& a, const ::tokuly::identity::v1::Session& b);
inline bool operator!=(const ::tokuly::identity::v1::Session& a, const ::tokuly::identity::v1::Session& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SetBirthdateRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SetBirthdateRequest& out);
inline bool operator==(const ::tokuly::identity::v1::SetBirthdateRequest& a, const ::tokuly::identity::v1::SetBirthdateRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::SetBirthdateRequest& a, const ::tokuly::identity::v1::SetBirthdateRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SetBirthdateResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SetBirthdateResponse& out);
inline bool operator==(const ::tokuly::identity::v1::SetBirthdateResponse& a, const ::tokuly::identity::v1::SetBirthdateResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::SetBirthdateResponse& a, const ::tokuly::identity::v1::SetBirthdateResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SetStatusRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SetStatusRequest& out);
inline bool operator==(const ::tokuly::identity::v1::SetStatusRequest& a, const ::tokuly::identity::v1::SetStatusRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::SetStatusRequest& a, const ::tokuly::identity::v1::SetStatusRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SetStatusResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SetStatusResponse& out);
inline bool operator==(const ::tokuly::identity::v1::SetStatusResponse& a, const ::tokuly::identity::v1::SetStatusResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::SetStatusResponse& a, const ::tokuly::identity::v1::SetStatusResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Settings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Settings& out);
inline bool operator==(const ::tokuly::identity::v1::Settings& a, const ::tokuly::identity::v1::Settings& b);
inline bool operator!=(const ::tokuly::identity::v1::Settings& a, const ::tokuly::identity::v1::Settings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SignInRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SignInRequest& out);
inline bool operator==(const ::tokuly::identity::v1::SignInRequest& a, const ::tokuly::identity::v1::SignInRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::SignInRequest& a, const ::tokuly::identity::v1::SignInRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SignOutRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SignOutRequest& out);
inline bool operator==(const ::tokuly::identity::v1::SignOutRequest& a, const ::tokuly::identity::v1::SignOutRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::SignOutRequest& a, const ::tokuly::identity::v1::SignOutRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SignOutResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SignOutResponse& out);
inline bool operator==(const ::tokuly::identity::v1::SignOutResponse& a, const ::tokuly::identity::v1::SignOutResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::SignOutResponse& a, const ::tokuly::identity::v1::SignOutResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SignUpRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SignUpRequest& out);
inline bool operator==(const ::tokuly::identity::v1::SignUpRequest& a, const ::tokuly::identity::v1::SignUpRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::SignUpRequest& a, const ::tokuly::identity::v1::SignUpRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::StartDeviceLoginRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::StartDeviceLoginRequest& out);
inline bool operator==(const ::tokuly::identity::v1::StartDeviceLoginRequest& a, const ::tokuly::identity::v1::StartDeviceLoginRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::StartDeviceLoginRequest& a, const ::tokuly::identity::v1::StartDeviceLoginRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::StartDeviceLoginResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::StartDeviceLoginResponse& out);
inline bool operator==(const ::tokuly::identity::v1::StartDeviceLoginResponse& a, const ::tokuly::identity::v1::StartDeviceLoginResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::StartDeviceLoginResponse& a, const ::tokuly::identity::v1::StartDeviceLoginResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Status& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Status& out);
inline bool operator==(const ::tokuly::identity::v1::Status& a, const ::tokuly::identity::v1::Status& b);
inline bool operator!=(const ::tokuly::identity::v1::Status& a, const ::tokuly::identity::v1::Status& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SuggestProfileTagsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SuggestProfileTagsRequest& out);
inline bool operator==(const ::tokuly::identity::v1::SuggestProfileTagsRequest& a, const ::tokuly::identity::v1::SuggestProfileTagsRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::SuggestProfileTagsRequest& a, const ::tokuly::identity::v1::SuggestProfileTagsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SuggestProfileTagsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SuggestProfileTagsResponse& out);
inline bool operator==(const ::tokuly::identity::v1::SuggestProfileTagsResponse& a, const ::tokuly::identity::v1::SuggestProfileTagsResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::SuggestProfileTagsResponse& a, const ::tokuly::identity::v1::SuggestProfileTagsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SwitchAccountRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SwitchAccountRequest& out);
inline bool operator==(const ::tokuly::identity::v1::SwitchAccountRequest& a, const ::tokuly::identity::v1::SwitchAccountRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::SwitchAccountRequest& a, const ::tokuly::identity::v1::SwitchAccountRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::TagSuggestion& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::TagSuggestion& out);
inline bool operator==(const ::tokuly::identity::v1::TagSuggestion& a, const ::tokuly::identity::v1::TagSuggestion& b);
inline bool operator!=(const ::tokuly::identity::v1::TagSuggestion& a, const ::tokuly::identity::v1::TagSuggestion& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ThemeColors& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ThemeColors& out);
inline bool operator==(const ::tokuly::identity::v1::ThemeColors& a, const ::tokuly::identity::v1::ThemeColors& b);
inline bool operator!=(const ::tokuly::identity::v1::ThemeColors& a, const ::tokuly::identity::v1::ThemeColors& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ThemeColors::LightEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ThemeColors::LightEntry& out);
inline bool operator==(const ::tokuly::identity::v1::ThemeColors::LightEntry& a, const ::tokuly::identity::v1::ThemeColors::LightEntry& b);
inline bool operator!=(const ::tokuly::identity::v1::ThemeColors::LightEntry& a, const ::tokuly::identity::v1::ThemeColors::LightEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ThemeColors::DarkEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ThemeColors::DarkEntry& out);
inline bool operator==(const ::tokuly::identity::v1::ThemeColors::DarkEntry& a, const ::tokuly::identity::v1::ThemeColors::DarkEntry& b);
inline bool operator!=(const ::tokuly::identity::v1::ThemeColors::DarkEntry& a, const ::tokuly::identity::v1::ThemeColors::DarkEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::UpdateProfileExtrasRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::UpdateProfileExtrasRequest& out);
inline bool operator==(const ::tokuly::identity::v1::UpdateProfileExtrasRequest& a, const ::tokuly::identity::v1::UpdateProfileExtrasRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::UpdateProfileExtrasRequest& a, const ::tokuly::identity::v1::UpdateProfileExtrasRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::UpdateProfileExtrasResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::UpdateProfileExtrasResponse& out);
inline bool operator==(const ::tokuly::identity::v1::UpdateProfileExtrasResponse& a, const ::tokuly::identity::v1::UpdateProfileExtrasResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::UpdateProfileExtrasResponse& a, const ::tokuly::identity::v1::UpdateProfileExtrasResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::UpdateProfileRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::UpdateProfileRequest& out);
inline bool operator==(const ::tokuly::identity::v1::UpdateProfileRequest& a, const ::tokuly::identity::v1::UpdateProfileRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::UpdateProfileRequest& a, const ::tokuly::identity::v1::UpdateProfileRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::UpdateProfileResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::UpdateProfileResponse& out);
inline bool operator==(const ::tokuly::identity::v1::UpdateProfileResponse& a, const ::tokuly::identity::v1::UpdateProfileResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::UpdateProfileResponse& a, const ::tokuly::identity::v1::UpdateProfileResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::UpdateSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::UpdateSettingsRequest& out);
inline bool operator==(const ::tokuly::identity::v1::UpdateSettingsRequest& a, const ::tokuly::identity::v1::UpdateSettingsRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::UpdateSettingsRequest& a, const ::tokuly::identity::v1::UpdateSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::UpdateSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::UpdateSettingsResponse& out);
inline bool operator==(const ::tokuly::identity::v1::UpdateSettingsResponse& a, const ::tokuly::identity::v1::UpdateSettingsResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::UpdateSettingsResponse& a, const ::tokuly::identity::v1::UpdateSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::UserSearchResult& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::UserSearchResult& out);
inline bool operator==(const ::tokuly::identity::v1::UserSearchResult& a, const ::tokuly::identity::v1::UserSearchResult& b);
inline bool operator!=(const ::tokuly::identity::v1::UserSearchResult& a, const ::tokuly::identity::v1::UserSearchResult& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::VerifyEmailRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::VerifyEmailRequest& out);
inline bool operator==(const ::tokuly::identity::v1::VerifyEmailRequest& a, const ::tokuly::identity::v1::VerifyEmailRequest& b);
inline bool operator!=(const ::tokuly::identity::v1::VerifyEmailRequest& a, const ::tokuly::identity::v1::VerifyEmailRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::VerifyEmailResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::VerifyEmailResponse& out);
inline bool operator==(const ::tokuly::identity::v1::VerifyEmailResponse& a, const ::tokuly::identity::v1::VerifyEmailResponse& b);
inline bool operator!=(const ::tokuly::identity::v1::VerifyEmailResponse& a, const ::tokuly::identity::v1::VerifyEmailResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::identity::v1::Audience value) {
  switch (value) {
    case ::tokuly::identity::v1::Audience::AUDIENCE_UNSPECIFIED: return ::tokuly::Json("AUDIENCE_UNSPECIFIED");
    case ::tokuly::identity::v1::Audience::AUDIENCE_EVERYONE: return ::tokuly::Json("AUDIENCE_EVERYONE");
    case ::tokuly::identity::v1::Audience::AUDIENCE_FRIENDS_OF_FRIENDS: return ::tokuly::Json("AUDIENCE_FRIENDS_OF_FRIENDS");
    case ::tokuly::identity::v1::Audience::AUDIENCE_FRIENDS: return ::tokuly::Json("AUDIENCE_FRIENDS");
    case ::tokuly::identity::v1::Audience::AUDIENCE_NOBODY: return ::tokuly::Json("AUDIENCE_NOBODY");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Audience& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "AUDIENCE_UNSPECIFIED") { out = ::tokuly::identity::v1::Audience::AUDIENCE_UNSPECIFIED; return; }
    if (name == "AUDIENCE_EVERYONE") { out = ::tokuly::identity::v1::Audience::AUDIENCE_EVERYONE; return; }
    if (name == "AUDIENCE_FRIENDS_OF_FRIENDS") { out = ::tokuly::identity::v1::Audience::AUDIENCE_FRIENDS_OF_FRIENDS; return; }
    if (name == "AUDIENCE_FRIENDS") { out = ::tokuly::identity::v1::Audience::AUDIENCE_FRIENDS; return; }
    if (name == "AUDIENCE_NOBODY") { out = ::tokuly::identity::v1::Audience::AUDIENCE_NOBODY; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::identity::v1::Audience>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::identity::v1::BloodType value) {
  switch (value) {
    case ::tokuly::identity::v1::BloodType::BLOOD_TYPE_UNSPECIFIED: return ::tokuly::Json("BLOOD_TYPE_UNSPECIFIED");
    case ::tokuly::identity::v1::BloodType::BLOOD_TYPE_A: return ::tokuly::Json("BLOOD_TYPE_A");
    case ::tokuly::identity::v1::BloodType::BLOOD_TYPE_B: return ::tokuly::Json("BLOOD_TYPE_B");
    case ::tokuly::identity::v1::BloodType::BLOOD_TYPE_O: return ::tokuly::Json("BLOOD_TYPE_O");
    case ::tokuly::identity::v1::BloodType::BLOOD_TYPE_AB: return ::tokuly::Json("BLOOD_TYPE_AB");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BloodType& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "BLOOD_TYPE_UNSPECIFIED") { out = ::tokuly::identity::v1::BloodType::BLOOD_TYPE_UNSPECIFIED; return; }
    if (name == "BLOOD_TYPE_A") { out = ::tokuly::identity::v1::BloodType::BLOOD_TYPE_A; return; }
    if (name == "BLOOD_TYPE_B") { out = ::tokuly::identity::v1::BloodType::BLOOD_TYPE_B; return; }
    if (name == "BLOOD_TYPE_O") { out = ::tokuly::identity::v1::BloodType::BLOOD_TYPE_O; return; }
    if (name == "BLOOD_TYPE_AB") { out = ::tokuly::identity::v1::BloodType::BLOOD_TYPE_AB; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::identity::v1::BloodType>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::identity::v1::DeviceLoginStatus value) {
  switch (value) {
    case ::tokuly::identity::v1::DeviceLoginStatus::DEVICE_LOGIN_STATUS_UNSPECIFIED: return ::tokuly::Json("DEVICE_LOGIN_STATUS_UNSPECIFIED");
    case ::tokuly::identity::v1::DeviceLoginStatus::DEVICE_LOGIN_STATUS_PENDING: return ::tokuly::Json("DEVICE_LOGIN_STATUS_PENDING");
    case ::tokuly::identity::v1::DeviceLoginStatus::DEVICE_LOGIN_STATUS_APPROVED: return ::tokuly::Json("DEVICE_LOGIN_STATUS_APPROVED");
    case ::tokuly::identity::v1::DeviceLoginStatus::DEVICE_LOGIN_STATUS_DENIED: return ::tokuly::Json("DEVICE_LOGIN_STATUS_DENIED");
    case ::tokuly::identity::v1::DeviceLoginStatus::DEVICE_LOGIN_STATUS_EXPIRED: return ::tokuly::Json("DEVICE_LOGIN_STATUS_EXPIRED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeviceLoginStatus& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "DEVICE_LOGIN_STATUS_UNSPECIFIED") { out = ::tokuly::identity::v1::DeviceLoginStatus::DEVICE_LOGIN_STATUS_UNSPECIFIED; return; }
    if (name == "DEVICE_LOGIN_STATUS_PENDING") { out = ::tokuly::identity::v1::DeviceLoginStatus::DEVICE_LOGIN_STATUS_PENDING; return; }
    if (name == "DEVICE_LOGIN_STATUS_APPROVED") { out = ::tokuly::identity::v1::DeviceLoginStatus::DEVICE_LOGIN_STATUS_APPROVED; return; }
    if (name == "DEVICE_LOGIN_STATUS_DENIED") { out = ::tokuly::identity::v1::DeviceLoginStatus::DEVICE_LOGIN_STATUS_DENIED; return; }
    if (name == "DEVICE_LOGIN_STATUS_EXPIRED") { out = ::tokuly::identity::v1::DeviceLoginStatus::DEVICE_LOGIN_STATUS_EXPIRED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::identity::v1::DeviceLoginStatus>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::identity::v1::ProfileTagCategory value) {
  switch (value) {
    case ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_UNSPECIFIED: return ::tokuly::Json("PROFILE_TAG_CATEGORY_UNSPECIFIED");
    case ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_MUSIC: return ::tokuly::Json("PROFILE_TAG_CATEGORY_MUSIC");
    case ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_GAMES: return ::tokuly::Json("PROFILE_TAG_CATEGORY_GAMES");
    case ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_FOOD: return ::tokuly::Json("PROFILE_TAG_CATEGORY_FOOD");
    case ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_ANIME_MANGA: return ::tokuly::Json("PROFILE_TAG_CATEGORY_ANIME_MANGA");
    case ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_SPORTS: return ::tokuly::Json("PROFILE_TAG_CATEGORY_SPORTS");
    case ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_MOVIES_TV: return ::tokuly::Json("PROFILE_TAG_CATEGORY_MOVIES_TV");
    case ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_BOOKS: return ::tokuly::Json("PROFILE_TAG_CATEGORY_BOOKS");
    case ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_FASHION: return ::tokuly::Json("PROFILE_TAG_CATEGORY_FASHION");
    case ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_OTHER: return ::tokuly::Json("PROFILE_TAG_CATEGORY_OTHER");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileTagCategory& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PROFILE_TAG_CATEGORY_UNSPECIFIED") { out = ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_UNSPECIFIED; return; }
    if (name == "PROFILE_TAG_CATEGORY_MUSIC") { out = ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_MUSIC; return; }
    if (name == "PROFILE_TAG_CATEGORY_GAMES") { out = ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_GAMES; return; }
    if (name == "PROFILE_TAG_CATEGORY_FOOD") { out = ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_FOOD; return; }
    if (name == "PROFILE_TAG_CATEGORY_ANIME_MANGA") { out = ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_ANIME_MANGA; return; }
    if (name == "PROFILE_TAG_CATEGORY_SPORTS") { out = ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_SPORTS; return; }
    if (name == "PROFILE_TAG_CATEGORY_MOVIES_TV") { out = ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_MOVIES_TV; return; }
    if (name == "PROFILE_TAG_CATEGORY_BOOKS") { out = ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_BOOKS; return; }
    if (name == "PROFILE_TAG_CATEGORY_FASHION") { out = ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_FASHION; return; }
    if (name == "PROFILE_TAG_CATEGORY_OTHER") { out = ::tokuly::identity::v1::ProfileTagCategory::PROFILE_TAG_CATEGORY_OTHER; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::identity::v1::ProfileTagCategory>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::identity::v1::ProfileThemeStyle value) {
  switch (value) {
    case ::tokuly::identity::v1::ProfileThemeStyle::PROFILE_THEME_STYLE_UNSPECIFIED: return ::tokuly::Json("PROFILE_THEME_STYLE_UNSPECIFIED");
    case ::tokuly::identity::v1::ProfileThemeStyle::PROFILE_THEME_STYLE_POP: return ::tokuly::Json("PROFILE_THEME_STYLE_POP");
    case ::tokuly::identity::v1::ProfileThemeStyle::PROFILE_THEME_STYLE_PASTEL: return ::tokuly::Json("PROFILE_THEME_STYLE_PASTEL");
    case ::tokuly::identity::v1::ProfileThemeStyle::PROFILE_THEME_STYLE_NEON: return ::tokuly::Json("PROFILE_THEME_STYLE_NEON");
    case ::tokuly::identity::v1::ProfileThemeStyle::PROFILE_THEME_STYLE_MONO: return ::tokuly::Json("PROFILE_THEME_STYLE_MONO");
    case ::tokuly::identity::v1::ProfileThemeStyle::PROFILE_THEME_STYLE_NIGHT: return ::tokuly::Json("PROFILE_THEME_STYLE_NIGHT");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileThemeStyle& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PROFILE_THEME_STYLE_UNSPECIFIED") { out = ::tokuly::identity::v1::ProfileThemeStyle::PROFILE_THEME_STYLE_UNSPECIFIED; return; }
    if (name == "PROFILE_THEME_STYLE_POP") { out = ::tokuly::identity::v1::ProfileThemeStyle::PROFILE_THEME_STYLE_POP; return; }
    if (name == "PROFILE_THEME_STYLE_PASTEL") { out = ::tokuly::identity::v1::ProfileThemeStyle::PROFILE_THEME_STYLE_PASTEL; return; }
    if (name == "PROFILE_THEME_STYLE_NEON") { out = ::tokuly::identity::v1::ProfileThemeStyle::PROFILE_THEME_STYLE_NEON; return; }
    if (name == "PROFILE_THEME_STYLE_MONO") { out = ::tokuly::identity::v1::ProfileThemeStyle::PROFILE_THEME_STYLE_MONO; return; }
    if (name == "PROFILE_THEME_STYLE_NIGHT") { out = ::tokuly::identity::v1::ProfileThemeStyle::PROFILE_THEME_STYLE_NIGHT; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::identity::v1::ProfileThemeStyle>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::identity::v1::Relationship value) {
  switch (value) {
    case ::tokuly::identity::v1::Relationship::RELATIONSHIP_UNSPECIFIED: return ::tokuly::Json("RELATIONSHIP_UNSPECIFIED");
    case ::tokuly::identity::v1::Relationship::RELATIONSHIP_NONE: return ::tokuly::Json("RELATIONSHIP_NONE");
    case ::tokuly::identity::v1::Relationship::RELATIONSHIP_SELF: return ::tokuly::Json("RELATIONSHIP_SELF");
    case ::tokuly::identity::v1::Relationship::RELATIONSHIP_FRIENDS: return ::tokuly::Json("RELATIONSHIP_FRIENDS");
    case ::tokuly::identity::v1::Relationship::RELATIONSHIP_REQUEST_SENT: return ::tokuly::Json("RELATIONSHIP_REQUEST_SENT");
    case ::tokuly::identity::v1::Relationship::RELATIONSHIP_REQUEST_RECEIVED: return ::tokuly::Json("RELATIONSHIP_REQUEST_RECEIVED");
    case ::tokuly::identity::v1::Relationship::RELATIONSHIP_BLOCKED: return ::tokuly::Json("RELATIONSHIP_BLOCKED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Relationship& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "RELATIONSHIP_UNSPECIFIED") { out = ::tokuly::identity::v1::Relationship::RELATIONSHIP_UNSPECIFIED; return; }
    if (name == "RELATIONSHIP_NONE") { out = ::tokuly::identity::v1::Relationship::RELATIONSHIP_NONE; return; }
    if (name == "RELATIONSHIP_SELF") { out = ::tokuly::identity::v1::Relationship::RELATIONSHIP_SELF; return; }
    if (name == "RELATIONSHIP_FRIENDS") { out = ::tokuly::identity::v1::Relationship::RELATIONSHIP_FRIENDS; return; }
    if (name == "RELATIONSHIP_REQUEST_SENT") { out = ::tokuly::identity::v1::Relationship::RELATIONSHIP_REQUEST_SENT; return; }
    if (name == "RELATIONSHIP_REQUEST_RECEIVED") { out = ::tokuly::identity::v1::Relationship::RELATIONSHIP_REQUEST_RECEIVED; return; }
    if (name == "RELATIONSHIP_BLOCKED") { out = ::tokuly::identity::v1::Relationship::RELATIONSHIP_BLOCKED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::identity::v1::Relationship>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::identity::v1::Zodiac value) {
  switch (value) {
    case ::tokuly::identity::v1::Zodiac::ZODIAC_UNSPECIFIED: return ::tokuly::Json("ZODIAC_UNSPECIFIED");
    case ::tokuly::identity::v1::Zodiac::ZODIAC_ARIES: return ::tokuly::Json("ZODIAC_ARIES");
    case ::tokuly::identity::v1::Zodiac::ZODIAC_TAURUS: return ::tokuly::Json("ZODIAC_TAURUS");
    case ::tokuly::identity::v1::Zodiac::ZODIAC_GEMINI: return ::tokuly::Json("ZODIAC_GEMINI");
    case ::tokuly::identity::v1::Zodiac::ZODIAC_CANCER: return ::tokuly::Json("ZODIAC_CANCER");
    case ::tokuly::identity::v1::Zodiac::ZODIAC_LEO: return ::tokuly::Json("ZODIAC_LEO");
    case ::tokuly::identity::v1::Zodiac::ZODIAC_VIRGO: return ::tokuly::Json("ZODIAC_VIRGO");
    case ::tokuly::identity::v1::Zodiac::ZODIAC_LIBRA: return ::tokuly::Json("ZODIAC_LIBRA");
    case ::tokuly::identity::v1::Zodiac::ZODIAC_SCORPIO: return ::tokuly::Json("ZODIAC_SCORPIO");
    case ::tokuly::identity::v1::Zodiac::ZODIAC_SAGITTARIUS: return ::tokuly::Json("ZODIAC_SAGITTARIUS");
    case ::tokuly::identity::v1::Zodiac::ZODIAC_CAPRICORN: return ::tokuly::Json("ZODIAC_CAPRICORN");
    case ::tokuly::identity::v1::Zodiac::ZODIAC_AQUARIUS: return ::tokuly::Json("ZODIAC_AQUARIUS");
    case ::tokuly::identity::v1::Zodiac::ZODIAC_PISCES: return ::tokuly::Json("ZODIAC_PISCES");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Zodiac& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ZODIAC_UNSPECIFIED") { out = ::tokuly::identity::v1::Zodiac::ZODIAC_UNSPECIFIED; return; }
    if (name == "ZODIAC_ARIES") { out = ::tokuly::identity::v1::Zodiac::ZODIAC_ARIES; return; }
    if (name == "ZODIAC_TAURUS") { out = ::tokuly::identity::v1::Zodiac::ZODIAC_TAURUS; return; }
    if (name == "ZODIAC_GEMINI") { out = ::tokuly::identity::v1::Zodiac::ZODIAC_GEMINI; return; }
    if (name == "ZODIAC_CANCER") { out = ::tokuly::identity::v1::Zodiac::ZODIAC_CANCER; return; }
    if (name == "ZODIAC_LEO") { out = ::tokuly::identity::v1::Zodiac::ZODIAC_LEO; return; }
    if (name == "ZODIAC_VIRGO") { out = ::tokuly::identity::v1::Zodiac::ZODIAC_VIRGO; return; }
    if (name == "ZODIAC_LIBRA") { out = ::tokuly::identity::v1::Zodiac::ZODIAC_LIBRA; return; }
    if (name == "ZODIAC_SCORPIO") { out = ::tokuly::identity::v1::Zodiac::ZODIAC_SCORPIO; return; }
    if (name == "ZODIAC_SAGITTARIUS") { out = ::tokuly::identity::v1::Zodiac::ZODIAC_SAGITTARIUS; return; }
    if (name == "ZODIAC_CAPRICORN") { out = ::tokuly::identity::v1::Zodiac::ZODIAC_CAPRICORN; return; }
    if (name == "ZODIAC_AQUARIUS") { out = ::tokuly::identity::v1::Zodiac::ZODIAC_AQUARIUS; return; }
    if (name == "ZODIAC_PISCES") { out = ::tokuly::identity::v1::Zodiac::ZODIAC_PISCES; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::identity::v1::Zodiac>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::AppearanceSettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.theme.empty()) obj["theme"] = toJsonValue(value.theme);
  if (!value.map_style.empty()) obj["mapStyle"] = toJsonValue(value.map_style);
  if (!value.accent_color.empty()) obj["accentColor"] = toJsonValue(value.accent_color);
  if (value.dopamine_level != 0) obj["dopamineLevel"] = toJsonValue(value.dopamine_level);
  if (value.sounds != 0) obj["sounds"] = toJsonValue(value.sounds);
  if (value.haptics != 0) obj["haptics"] = toJsonValue(value.haptics);
  if (!value.distance_unit.empty()) obj["distanceUnit"] = toJsonValue(value.distance_unit);
  if (value.autoplay != 0) obj["autoplay"] = toJsonValue(value.autoplay);
  if (value.custom_colors) obj["customColors"] = toJsonValue(*value.custom_colors);
  if (value.deck) obj["deck"] = toJsonValue(*value.deck);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::AppearanceSettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("theme")) fromJsonValue(json["theme"], out.theme);
  if (json.contains("mapStyle")) fromJsonValue(json["mapStyle"], out.map_style);
  if (json.contains("accentColor")) fromJsonValue(json["accentColor"], out.accent_color);
  if (json.contains("dopamineLevel")) fromJsonValue(json["dopamineLevel"], out.dopamine_level);
  if (json.contains("sounds")) fromJsonValue(json["sounds"], out.sounds);
  if (json.contains("haptics")) fromJsonValue(json["haptics"], out.haptics);
  if (json.contains("distanceUnit")) fromJsonValue(json["distanceUnit"], out.distance_unit);
  if (json.contains("autoplay")) fromJsonValue(json["autoplay"], out.autoplay);
  if (json.contains("customColors")) fromJsonValue(json["customColors"], out.custom_colors);
  if (json.contains("deck")) fromJsonValue(json["deck"], out.deck);
}
inline bool operator==(const ::tokuly::identity::v1::AppearanceSettings& a, const ::tokuly::identity::v1::AppearanceSettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::AppearanceSettings& a, const ::tokuly::identity::v1::AppearanceSettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ApproveDeviceLoginRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_code.empty()) obj["userCode"] = toJsonValue(value.user_code);
  if (value.approve != 0) obj["approve"] = toJsonValue(value.approve);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ApproveDeviceLoginRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userCode")) fromJsonValue(json["userCode"], out.user_code);
  if (json.contains("approve")) fromJsonValue(json["approve"], out.approve);
}
inline bool operator==(const ::tokuly::identity::v1::ApproveDeviceLoginRequest& a, const ::tokuly::identity::v1::ApproveDeviceLoginRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ApproveDeviceLoginRequest& a, const ::tokuly::identity::v1::ApproveDeviceLoginRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ApproveDeviceLoginResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ApproveDeviceLoginResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::ApproveDeviceLoginResponse& a, const ::tokuly::identity::v1::ApproveDeviceLoginResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ApproveDeviceLoginResponse& a, const ::tokuly::identity::v1::ApproveDeviceLoginResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::AuthCapabilities& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.passkeys_available != 0) obj["passkeysAvailable"] = toJsonValue(value.passkeys_available);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::AuthCapabilities& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("passkeysAvailable")) fromJsonValue(json["passkeysAvailable"], out.passkeys_available);
}
inline bool operator==(const ::tokuly::identity::v1::AuthCapabilities& a, const ::tokuly::identity::v1::AuthCapabilities& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::AuthCapabilities& a, const ::tokuly::identity::v1::AuthCapabilities& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::AuthResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.access_token.empty()) obj["accessToken"] = toJsonValue(value.access_token);
  if (!value.refresh_token.empty()) obj["refreshToken"] = toJsonValue(value.refresh_token);
  if (value.access_token_expires_at.seconds != 0 || value.access_token_expires_at.nanos != 0) obj["accessTokenExpiresAt"] = toJsonValue(value.access_token_expires_at);
  if (value.me) obj["me"] = toJsonValue(*value.me);
  if (value.mfa_required != 0) obj["mfaRequired"] = toJsonValue(value.mfa_required);
  if (!value.session_id.empty()) obj["sessionId"] = toJsonValue(value.session_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::AuthResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("accessToken")) fromJsonValue(json["accessToken"], out.access_token);
  if (json.contains("refreshToken")) fromJsonValue(json["refreshToken"], out.refresh_token);
  if (json.contains("accessTokenExpiresAt")) fromJsonValue(json["accessTokenExpiresAt"], out.access_token_expires_at);
  if (json.contains("me")) fromJsonValue(json["me"], out.me);
  if (json.contains("mfaRequired")) fromJsonValue(json["mfaRequired"], out.mfa_required);
  if (json.contains("sessionId")) fromJsonValue(json["sessionId"], out.session_id);
}
inline bool operator==(const ::tokuly::identity::v1::AuthResponse& a, const ::tokuly::identity::v1::AuthResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::AuthResponse& a, const ::tokuly::identity::v1::AuthResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BatchGetUsersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_ids.empty()) obj["userIds"] = toJsonValue(value.user_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BatchGetUsersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userIds")) fromJsonValue(json["userIds"], out.user_ids);
}
inline bool operator==(const ::tokuly::identity::v1::BatchGetUsersRequest& a, const ::tokuly::identity::v1::BatchGetUsersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::BatchGetUsersRequest& a, const ::tokuly::identity::v1::BatchGetUsersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BatchGetUsersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.users.empty()) obj["users"] = toJsonValue(value.users);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BatchGetUsersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("users")) fromJsonValue(json["users"], out.users);
}
inline bool operator==(const ::tokuly::identity::v1::BatchGetUsersResponse& a, const ::tokuly::identity::v1::BatchGetUsersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::BatchGetUsersResponse& a, const ::tokuly::identity::v1::BatchGetUsersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginConnectionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.provider.empty()) obj["provider"] = toJsonValue(value.provider);
  if (!value.redirect_uri.empty()) obj["redirectUri"] = toJsonValue(value.redirect_uri);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginConnectionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
  if (json.contains("redirectUri")) fromJsonValue(json["redirectUri"], out.redirect_uri);
}
inline bool operator==(const ::tokuly::identity::v1::BeginConnectionRequest& a, const ::tokuly::identity::v1::BeginConnectionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::BeginConnectionRequest& a, const ::tokuly::identity::v1::BeginConnectionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginConnectionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.authorization_url.empty()) obj["authorizationUrl"] = toJsonValue(value.authorization_url);
  if (!value.state.empty()) obj["state"] = toJsonValue(value.state);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginConnectionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("authorizationUrl")) fromJsonValue(json["authorizationUrl"], out.authorization_url);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
}
inline bool operator==(const ::tokuly::identity::v1::BeginConnectionResponse& a, const ::tokuly::identity::v1::BeginConnectionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::BeginConnectionResponse& a, const ::tokuly::identity::v1::BeginConnectionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginPasskeyRegistrationRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.current_password.empty()) obj["currentPassword"] = toJsonValue(value.current_password);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginPasskeyRegistrationRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("currentPassword")) fromJsonValue(json["currentPassword"], out.current_password);
}
inline bool operator==(const ::tokuly::identity::v1::BeginPasskeyRegistrationRequest& a, const ::tokuly::identity::v1::BeginPasskeyRegistrationRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::BeginPasskeyRegistrationRequest& a, const ::tokuly::identity::v1::BeginPasskeyRegistrationRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginPasskeyRegistrationResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.challenge_id.empty()) obj["challengeId"] = toJsonValue(value.challenge_id);
  if (!value.options_json.empty()) obj["optionsJson"] = toJsonValue(value.options_json);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginPasskeyRegistrationResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("challengeId")) fromJsonValue(json["challengeId"], out.challenge_id);
  if (json.contains("optionsJson")) fromJsonValue(json["optionsJson"], out.options_json);
}
inline bool operator==(const ::tokuly::identity::v1::BeginPasskeyRegistrationResponse& a, const ::tokuly::identity::v1::BeginPasskeyRegistrationResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::BeginPasskeyRegistrationResponse& a, const ::tokuly::identity::v1::BeginPasskeyRegistrationResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginPasskeySignInRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.identifier.empty()) obj["identifier"] = toJsonValue(value.identifier);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginPasskeySignInRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("identifier")) fromJsonValue(json["identifier"], out.identifier);
}
inline bool operator==(const ::tokuly::identity::v1::BeginPasskeySignInRequest& a, const ::tokuly::identity::v1::BeginPasskeySignInRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::BeginPasskeySignInRequest& a, const ::tokuly::identity::v1::BeginPasskeySignInRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginPasskeySignInResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.challenge_id.empty()) obj["challengeId"] = toJsonValue(value.challenge_id);
  if (!value.options_json.empty()) obj["optionsJson"] = toJsonValue(value.options_json);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginPasskeySignInResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("challengeId")) fromJsonValue(json["challengeId"], out.challenge_id);
  if (json.contains("optionsJson")) fromJsonValue(json["optionsJson"], out.options_json);
}
inline bool operator==(const ::tokuly::identity::v1::BeginPasskeySignInResponse& a, const ::tokuly::identity::v1::BeginPasskeySignInResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::BeginPasskeySignInResponse& a, const ::tokuly::identity::v1::BeginPasskeySignInResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginTotpSetupRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginTotpSetupRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::BeginTotpSetupRequest& a, const ::tokuly::identity::v1::BeginTotpSetupRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::BeginTotpSetupRequest& a, const ::tokuly::identity::v1::BeginTotpSetupRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BeginTotpSetupResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.secret.empty()) obj["secret"] = toJsonValue(value.secret);
  if (!value.otpauth_url.empty()) obj["otpauthUrl"] = toJsonValue(value.otpauth_url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BeginTotpSetupResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("secret")) fromJsonValue(json["secret"], out.secret);
  if (json.contains("otpauthUrl")) fromJsonValue(json["otpauthUrl"], out.otpauth_url);
}
inline bool operator==(const ::tokuly::identity::v1::BeginTotpSetupResponse& a, const ::tokuly::identity::v1::BeginTotpSetupResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::BeginTotpSetupResponse& a, const ::tokuly::identity::v1::BeginTotpSetupResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::BirthdayView& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.month != 0) obj["month"] = toJsonValue(value.month);
  if (value.day != 0) obj["day"] = toJsonValue(value.day);
  if (value.year != 0) obj["year"] = toJsonValue(value.year);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::BirthdayView& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("month")) fromJsonValue(json["month"], out.month);
  if (json.contains("day")) fromJsonValue(json["day"], out.day);
  if (json.contains("year")) fromJsonValue(json["year"], out.year);
}
inline bool operator==(const ::tokuly::identity::v1::BirthdayView& a, const ::tokuly::identity::v1::BirthdayView& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::BirthdayView& a, const ::tokuly::identity::v1::BirthdayView& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::CancelAccountDeletionRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::CancelAccountDeletionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::CancelAccountDeletionRequest& a, const ::tokuly::identity::v1::CancelAccountDeletionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::CancelAccountDeletionRequest& a, const ::tokuly::identity::v1::CancelAccountDeletionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::CancelAccountDeletionResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::CancelAccountDeletionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::CancelAccountDeletionResponse& a, const ::tokuly::identity::v1::CancelAccountDeletionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::CancelAccountDeletionResponse& a, const ::tokuly::identity::v1::CancelAccountDeletionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ChangeEmailRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.new_email.empty()) obj["newEmail"] = toJsonValue(value.new_email);
  if (!value.current_password.empty()) obj["currentPassword"] = toJsonValue(value.current_password);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ChangeEmailRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("newEmail")) fromJsonValue(json["newEmail"], out.new_email);
  if (json.contains("currentPassword")) fromJsonValue(json["currentPassword"], out.current_password);
}
inline bool operator==(const ::tokuly::identity::v1::ChangeEmailRequest& a, const ::tokuly::identity::v1::ChangeEmailRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ChangeEmailRequest& a, const ::tokuly::identity::v1::ChangeEmailRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ChangeEmailResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ChangeEmailResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::ChangeEmailResponse& a, const ::tokuly::identity::v1::ChangeEmailResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ChangeEmailResponse& a, const ::tokuly::identity::v1::ChangeEmailResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ChangePasswordRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.current_password.empty()) obj["currentPassword"] = toJsonValue(value.current_password);
  if (!value.new_password.empty()) obj["newPassword"] = toJsonValue(value.new_password);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ChangePasswordRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("currentPassword")) fromJsonValue(json["currentPassword"], out.current_password);
  if (json.contains("newPassword")) fromJsonValue(json["newPassword"], out.new_password);
}
inline bool operator==(const ::tokuly::identity::v1::ChangePasswordRequest& a, const ::tokuly::identity::v1::ChangePasswordRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ChangePasswordRequest& a, const ::tokuly::identity::v1::ChangePasswordRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ChangePasswordResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ChangePasswordResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::ChangePasswordResponse& a, const ::tokuly::identity::v1::ChangePasswordResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ChangePasswordResponse& a, const ::tokuly::identity::v1::ChangePasswordResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::CheckHandleRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.handle.empty()) obj["handle"] = toJsonValue(value.handle);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::CheckHandleRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
}
inline bool operator==(const ::tokuly::identity::v1::CheckHandleRequest& a, const ::tokuly::identity::v1::CheckHandleRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::CheckHandleRequest& a, const ::tokuly::identity::v1::CheckHandleRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::CheckHandleResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.available != 0) obj["available"] = toJsonValue(value.available);
  if (!value.normalized.empty()) obj["normalized"] = toJsonValue(value.normalized);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::CheckHandleResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("available")) fromJsonValue(json["available"], out.available);
  if (json.contains("normalized")) fromJsonValue(json["normalized"], out.normalized);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::identity::v1::CheckHandleResponse& a, const ::tokuly::identity::v1::CheckHandleResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::CheckHandleResponse& a, const ::tokuly::identity::v1::CheckHandleResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ClientInfo& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.platform) != 0) obj["platform"] = toJsonValue(value.platform);
  if (!value.device_name.empty()) obj["deviceName"] = toJsonValue(value.device_name);
  if (!value.app_version.empty()) obj["appVersion"] = toJsonValue(value.app_version);
  if (!value.device_id.empty()) obj["deviceId"] = toJsonValue(value.device_id);
  if (!value.locale.empty()) obj["locale"] = toJsonValue(value.locale);
  if (!value.time_zone.empty()) obj["timeZone"] = toJsonValue(value.time_zone);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ClientInfo& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("platform")) fromJsonValue(json["platform"], out.platform);
  if (json.contains("deviceName")) fromJsonValue(json["deviceName"], out.device_name);
  if (json.contains("appVersion")) fromJsonValue(json["appVersion"], out.app_version);
  if (json.contains("deviceId")) fromJsonValue(json["deviceId"], out.device_id);
  if (json.contains("locale")) fromJsonValue(json["locale"], out.locale);
  if (json.contains("timeZone")) fromJsonValue(json["timeZone"], out.time_zone);
}
inline bool operator==(const ::tokuly::identity::v1::ClientInfo& a, const ::tokuly::identity::v1::ClientInfo& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ClientInfo& a, const ::tokuly::identity::v1::ClientInfo& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Connection& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.provider.empty()) obj["provider"] = toJsonValue(value.provider);
  if (!value.account_name.empty()) obj["accountName"] = toJsonValue(value.account_name);
  if (value.connected_at.seconds != 0 || value.connected_at.nanos != 0) obj["connectedAt"] = toJsonValue(value.connected_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Connection& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
  if (json.contains("accountName")) fromJsonValue(json["accountName"], out.account_name);
  if (json.contains("connectedAt")) fromJsonValue(json["connectedAt"], out.connected_at);
}
inline bool operator==(const ::tokuly::identity::v1::Connection& a, const ::tokuly::identity::v1::Connection& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::Connection& a, const ::tokuly::identity::v1::Connection& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::CreateWebHandoffRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  if (!value.verifier_hash.empty()) obj["verifierHash"] = toJsonValue(value.verifier_hash);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::CreateWebHandoffRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
  if (json.contains("verifierHash")) fromJsonValue(json["verifierHash"], out.verifier_hash);
}
inline bool operator==(const ::tokuly::identity::v1::CreateWebHandoffRequest& a, const ::tokuly::identity::v1::CreateWebHandoffRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::CreateWebHandoffRequest& a, const ::tokuly::identity::v1::CreateWebHandoffRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::CreateWebHandoffResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::CreateWebHandoffResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
}
inline bool operator==(const ::tokuly::identity::v1::CreateWebHandoffResponse& a, const ::tokuly::identity::v1::CreateWebHandoffResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::CreateWebHandoffResponse& a, const ::tokuly::identity::v1::CreateWebHandoffResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeckColumn& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.kind.empty()) obj["kind"] = toJsonValue(value.kind);
  if (!value.params.empty()) obj["params"] = toJsonValue(value.params);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (value.width != 0) obj["width"] = toJsonValue(value.width);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeckColumn& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("params")) fromJsonValue(json["params"], out.params);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("width")) fromJsonValue(json["width"], out.width);
}
inline bool operator==(const ::tokuly::identity::v1::DeckColumn& a, const ::tokuly::identity::v1::DeckColumn& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::DeckColumn& a, const ::tokuly::identity::v1::DeckColumn& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeckColumn::ParamsEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (!value.value.empty()) obj["value"] = toJsonValue(value.value);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeckColumn::ParamsEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("value")) fromJsonValue(json["value"], out.value);
}
inline bool operator==(const ::tokuly::identity::v1::DeckColumn::ParamsEntry& a, const ::tokuly::identity::v1::DeckColumn::ParamsEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::DeckColumn::ParamsEntry& a, const ::tokuly::identity::v1::DeckColumn::ParamsEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeckLayout& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  if (!value.columns.empty()) obj["columns"] = toJsonValue(value.columns);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeckLayout& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
  if (json.contains("columns")) fromJsonValue(json["columns"], out.columns);
}
inline bool operator==(const ::tokuly::identity::v1::DeckLayout& a, const ::tokuly::identity::v1::DeckLayout& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::DeckLayout& a, const ::tokuly::identity::v1::DeckLayout& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeleteConnectionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.provider.empty()) obj["provider"] = toJsonValue(value.provider);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeleteConnectionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
}
inline bool operator==(const ::tokuly::identity::v1::DeleteConnectionRequest& a, const ::tokuly::identity::v1::DeleteConnectionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::DeleteConnectionRequest& a, const ::tokuly::identity::v1::DeleteConnectionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeleteConnectionResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeleteConnectionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::DeleteConnectionResponse& a, const ::tokuly::identity::v1::DeleteConnectionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::DeleteConnectionResponse& a, const ::tokuly::identity::v1::DeleteConnectionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeletePasskeyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.passkey_id.empty()) obj["passkeyId"] = toJsonValue(value.passkey_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeletePasskeyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("passkeyId")) fromJsonValue(json["passkeyId"], out.passkey_id);
}
inline bool operator==(const ::tokuly::identity::v1::DeletePasskeyRequest& a, const ::tokuly::identity::v1::DeletePasskeyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::DeletePasskeyRequest& a, const ::tokuly::identity::v1::DeletePasskeyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeletePasskeyResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeletePasskeyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::DeletePasskeyResponse& a, const ::tokuly::identity::v1::DeletePasskeyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::DeletePasskeyResponse& a, const ::tokuly::identity::v1::DeletePasskeyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DeviceAccount& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.session_id.empty()) obj["sessionId"] = toJsonValue(value.session_id);
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.active != 0) obj["active"] = toJsonValue(value.active);
  if (value.mfa_required != 0) obj["mfaRequired"] = toJsonValue(value.mfa_required);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DeviceAccount& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sessionId")) fromJsonValue(json["sessionId"], out.session_id);
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("active")) fromJsonValue(json["active"], out.active);
  if (json.contains("mfaRequired")) fromJsonValue(json["mfaRequired"], out.mfa_required);
}
inline bool operator==(const ::tokuly::identity::v1::DeviceAccount& a, const ::tokuly::identity::v1::DeviceAccount& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::DeviceAccount& a, const ::tokuly::identity::v1::DeviceAccount& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DisableTotpRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.code.empty()) obj["code"] = toJsonValue(value.code);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DisableTotpRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("code")) fromJsonValue(json["code"], out.code);
}
inline bool operator==(const ::tokuly::identity::v1::DisableTotpRequest& a, const ::tokuly::identity::v1::DisableTotpRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::DisableTotpRequest& a, const ::tokuly::identity::v1::DisableTotpRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::DisableTotpResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::DisableTotpResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::DisableTotpResponse& a, const ::tokuly::identity::v1::DisableTotpResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::DisableTotpResponse& a, const ::tokuly::identity::v1::DisableTotpResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::EnableTotpRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.code.empty()) obj["code"] = toJsonValue(value.code);
  if (!value.current_password.empty()) obj["currentPassword"] = toJsonValue(value.current_password);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::EnableTotpRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("code")) fromJsonValue(json["code"], out.code);
  if (json.contains("currentPassword")) fromJsonValue(json["currentPassword"], out.current_password);
}
inline bool operator==(const ::tokuly::identity::v1::EnableTotpRequest& a, const ::tokuly::identity::v1::EnableTotpRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::EnableTotpRequest& a, const ::tokuly::identity::v1::EnableTotpRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::EnableTotpResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.recovery_codes.empty()) obj["recoveryCodes"] = toJsonValue(value.recovery_codes);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::EnableTotpResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("recoveryCodes")) fromJsonValue(json["recoveryCodes"], out.recovery_codes);
}
inline bool operator==(const ::tokuly::identity::v1::EnableTotpResponse& a, const ::tokuly::identity::v1::EnableTotpResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::EnableTotpResponse& a, const ::tokuly::identity::v1::EnableTotpResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::FinishConnectionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.provider.empty()) obj["provider"] = toJsonValue(value.provider);
  if (!value.code.empty()) obj["code"] = toJsonValue(value.code);
  if (!value.state.empty()) obj["state"] = toJsonValue(value.state);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::FinishConnectionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
  if (json.contains("code")) fromJsonValue(json["code"], out.code);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
}
inline bool operator==(const ::tokuly::identity::v1::FinishConnectionRequest& a, const ::tokuly::identity::v1::FinishConnectionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::FinishConnectionRequest& a, const ::tokuly::identity::v1::FinishConnectionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::FinishConnectionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.connection) obj["connection"] = toJsonValue(*value.connection);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::FinishConnectionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("connection")) fromJsonValue(json["connection"], out.connection);
}
inline bool operator==(const ::tokuly::identity::v1::FinishConnectionResponse& a, const ::tokuly::identity::v1::FinishConnectionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::FinishConnectionResponse& a, const ::tokuly::identity::v1::FinishConnectionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::FinishPasskeyRegistrationRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.challenge_id.empty()) obj["challengeId"] = toJsonValue(value.challenge_id);
  if (!value.credential_json.empty()) obj["credentialJson"] = toJsonValue(value.credential_json);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::FinishPasskeyRegistrationRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("challengeId")) fromJsonValue(json["challengeId"], out.challenge_id);
  if (json.contains("credentialJson")) fromJsonValue(json["credentialJson"], out.credential_json);
}
inline bool operator==(const ::tokuly::identity::v1::FinishPasskeyRegistrationRequest& a, const ::tokuly::identity::v1::FinishPasskeyRegistrationRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::FinishPasskeyRegistrationRequest& a, const ::tokuly::identity::v1::FinishPasskeyRegistrationRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::FinishPasskeyRegistrationResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.passkey) obj["passkey"] = toJsonValue(*value.passkey);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::FinishPasskeyRegistrationResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("passkey")) fromJsonValue(json["passkey"], out.passkey);
}
inline bool operator==(const ::tokuly::identity::v1::FinishPasskeyRegistrationResponse& a, const ::tokuly::identity::v1::FinishPasskeyRegistrationResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::FinishPasskeyRegistrationResponse& a, const ::tokuly::identity::v1::FinishPasskeyRegistrationResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::FinishPasskeySignInRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.challenge_id.empty()) obj["challengeId"] = toJsonValue(value.challenge_id);
  if (!value.credential_json.empty()) obj["credentialJson"] = toJsonValue(value.credential_json);
  if (value.client) obj["client"] = toJsonValue(*value.client);
  if (value.add_account != 0) obj["addAccount"] = toJsonValue(value.add_account);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::FinishPasskeySignInRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("challengeId")) fromJsonValue(json["challengeId"], out.challenge_id);
  if (json.contains("credentialJson")) fromJsonValue(json["credentialJson"], out.credential_json);
  if (json.contains("client")) fromJsonValue(json["client"], out.client);
  if (json.contains("addAccount")) fromJsonValue(json["addAccount"], out.add_account);
}
inline bool operator==(const ::tokuly::identity::v1::FinishPasskeySignInRequest& a, const ::tokuly::identity::v1::FinishPasskeySignInRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::FinishPasskeySignInRequest& a, const ::tokuly::identity::v1::FinishPasskeySignInRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetAuthCapabilitiesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetAuthCapabilitiesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::GetAuthCapabilitiesRequest& a, const ::tokuly::identity::v1::GetAuthCapabilitiesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::GetAuthCapabilitiesRequest& a, const ::tokuly::identity::v1::GetAuthCapabilitiesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetAuthCapabilitiesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.capabilities) obj["capabilities"] = toJsonValue(*value.capabilities);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetAuthCapabilitiesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("capabilities")) fromJsonValue(json["capabilities"], out.capabilities);
}
inline bool operator==(const ::tokuly::identity::v1::GetAuthCapabilitiesResponse& a, const ::tokuly::identity::v1::GetAuthCapabilitiesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::GetAuthCapabilitiesResponse& a, const ::tokuly::identity::v1::GetAuthCapabilitiesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetDeviceLoginRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_code.empty()) obj["userCode"] = toJsonValue(value.user_code);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetDeviceLoginRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userCode")) fromJsonValue(json["userCode"], out.user_code);
}
inline bool operator==(const ::tokuly::identity::v1::GetDeviceLoginRequest& a, const ::tokuly::identity::v1::GetDeviceLoginRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::GetDeviceLoginRequest& a, const ::tokuly::identity::v1::GetDeviceLoginRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetDeviceLoginResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.client) obj["client"] = toJsonValue(*value.client);
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetDeviceLoginResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("client")) fromJsonValue(json["client"], out.client);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
}
inline bool operator==(const ::tokuly::identity::v1::GetDeviceLoginResponse& a, const ::tokuly::identity::v1::GetDeviceLoginResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::GetDeviceLoginResponse& a, const ::tokuly::identity::v1::GetDeviceLoginResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetMeRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetMeRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::GetMeRequest& a, const ::tokuly::identity::v1::GetMeRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::GetMeRequest& a, const ::tokuly::identity::v1::GetMeRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetMeResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.me) obj["me"] = toJsonValue(*value.me);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetMeResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("me")) fromJsonValue(json["me"], out.me);
}
inline bool operator==(const ::tokuly::identity::v1::GetMeResponse& a, const ::tokuly::identity::v1::GetMeResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::GetMeResponse& a, const ::tokuly::identity::v1::GetMeResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetProfileRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::identity::v1::GetProfileRequest::Oneof_by_user_id>(&value.by)) {
    obj["userId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::identity::v1::GetProfileRequest::Oneof_by_handle>(&value.by)) {
    obj["handle"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetProfileRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) {
    ::tokuly::identity::v1::GetProfileRequest::Oneof_by_user_id alt;
    fromJsonValue(json["userId"], alt.value);
    out.by = std::move(alt);
  }
  if (json.contains("handle")) {
    ::tokuly::identity::v1::GetProfileRequest::Oneof_by_handle alt;
    fromJsonValue(json["handle"], alt.value);
    out.by = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::identity::v1::GetProfileRequest& a, const ::tokuly::identity::v1::GetProfileRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::GetProfileRequest& a, const ::tokuly::identity::v1::GetProfileRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetProfileResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.profile) obj["profile"] = toJsonValue(*value.profile);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetProfileResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("profile")) fromJsonValue(json["profile"], out.profile);
}
inline bool operator==(const ::tokuly::identity::v1::GetProfileResponse& a, const ::tokuly::identity::v1::GetProfileResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::GetProfileResponse& a, const ::tokuly::identity::v1::GetProfileResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetProfileViewsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetProfileViewsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::GetProfileViewsRequest& a, const ::tokuly::identity::v1::GetProfileViewsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::GetProfileViewsRequest& a, const ::tokuly::identity::v1::GetProfileViewsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetProfileViewsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.total != 0) obj["total"] = toJsonValue(value.total);
  if (value.last_24h != 0) obj["last24h"] = toJsonValue(value.last_24h);
  if (!value.viewers.empty()) obj["viewers"] = toJsonValue(value.viewers);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetProfileViewsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("total")) fromJsonValue(json["total"], out.total);
  if (json.contains("last24h")) fromJsonValue(json["last24h"], out.last_24h);
  if (json.contains("viewers")) fromJsonValue(json["viewers"], out.viewers);
}
inline bool operator==(const ::tokuly::identity::v1::GetProfileViewsResponse& a, const ::tokuly::identity::v1::GetProfileViewsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::GetProfileViewsResponse& a, const ::tokuly::identity::v1::GetProfileViewsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetSettingsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::GetSettingsRequest& a, const ::tokuly::identity::v1::GetSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::GetSettingsRequest& a, const ::tokuly::identity::v1::GetSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::GetSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::GetSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::identity::v1::GetSettingsResponse& a, const ::tokuly::identity::v1::GetSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::GetSettingsResponse& a, const ::tokuly::identity::v1::GetSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListConnectionsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListConnectionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::ListConnectionsRequest& a, const ::tokuly::identity::v1::ListConnectionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ListConnectionsRequest& a, const ::tokuly::identity::v1::ListConnectionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListConnectionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.connections.empty()) obj["connections"] = toJsonValue(value.connections);
  if (!value.available_providers.empty()) obj["availableProviders"] = toJsonValue(value.available_providers);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListConnectionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("connections")) fromJsonValue(json["connections"], out.connections);
  if (json.contains("availableProviders")) fromJsonValue(json["availableProviders"], out.available_providers);
}
inline bool operator==(const ::tokuly::identity::v1::ListConnectionsResponse& a, const ::tokuly::identity::v1::ListConnectionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ListConnectionsResponse& a, const ::tokuly::identity::v1::ListConnectionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListDeviceAccountsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.refresh_tokens.empty()) obj["refreshTokens"] = toJsonValue(value.refresh_tokens);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListDeviceAccountsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("refreshTokens")) fromJsonValue(json["refreshTokens"], out.refresh_tokens);
}
inline bool operator==(const ::tokuly::identity::v1::ListDeviceAccountsRequest& a, const ::tokuly::identity::v1::ListDeviceAccountsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ListDeviceAccountsRequest& a, const ::tokuly::identity::v1::ListDeviceAccountsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListDeviceAccountsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.accounts.empty()) obj["accounts"] = toJsonValue(value.accounts);
  if (value.limit != 0) obj["limit"] = toJsonValue(value.limit);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListDeviceAccountsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("accounts")) fromJsonValue(json["accounts"], out.accounts);
  if (json.contains("limit")) fromJsonValue(json["limit"], out.limit);
}
inline bool operator==(const ::tokuly::identity::v1::ListDeviceAccountsResponse& a, const ::tokuly::identity::v1::ListDeviceAccountsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ListDeviceAccountsResponse& a, const ::tokuly::identity::v1::ListDeviceAccountsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListPasskeysRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListPasskeysRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::ListPasskeysRequest& a, const ::tokuly::identity::v1::ListPasskeysRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ListPasskeysRequest& a, const ::tokuly::identity::v1::ListPasskeysRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListPasskeysResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.passkeys.empty()) obj["passkeys"] = toJsonValue(value.passkeys);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListPasskeysResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("passkeys")) fromJsonValue(json["passkeys"], out.passkeys);
}
inline bool operator==(const ::tokuly::identity::v1::ListPasskeysResponse& a, const ::tokuly::identity::v1::ListPasskeysResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ListPasskeysResponse& a, const ::tokuly::identity::v1::ListPasskeysResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListProfilePromptsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListProfilePromptsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::ListProfilePromptsRequest& a, const ::tokuly::identity::v1::ListProfilePromptsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ListProfilePromptsRequest& a, const ::tokuly::identity::v1::ListProfilePromptsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListProfilePromptsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.prompts.empty()) obj["prompts"] = toJsonValue(value.prompts);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListProfilePromptsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("prompts")) fromJsonValue(json["prompts"], out.prompts);
}
inline bool operator==(const ::tokuly::identity::v1::ListProfilePromptsResponse& a, const ::tokuly::identity::v1::ListProfilePromptsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ListProfilePromptsResponse& a, const ::tokuly::identity::v1::ListProfilePromptsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListSecurityEventsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListSecurityEventsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::identity::v1::ListSecurityEventsRequest& a, const ::tokuly::identity::v1::ListSecurityEventsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ListSecurityEventsRequest& a, const ::tokuly::identity::v1::ListSecurityEventsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListSecurityEventsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.events.empty()) obj["events"] = toJsonValue(value.events);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListSecurityEventsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("events")) fromJsonValue(json["events"], out.events);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::identity::v1::ListSecurityEventsResponse& a, const ::tokuly::identity::v1::ListSecurityEventsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ListSecurityEventsResponse& a, const ::tokuly::identity::v1::ListSecurityEventsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListSessionsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListSessionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::ListSessionsRequest& a, const ::tokuly::identity::v1::ListSessionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ListSessionsRequest& a, const ::tokuly::identity::v1::ListSessionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ListSessionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.sessions.empty()) obj["sessions"] = toJsonValue(value.sessions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ListSessionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sessions")) fromJsonValue(json["sessions"], out.sessions);
}
inline bool operator==(const ::tokuly::identity::v1::ListSessionsResponse& a, const ::tokuly::identity::v1::ListSessionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ListSessionsResponse& a, const ::tokuly::identity::v1::ListSessionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Me& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.email.empty()) obj["email"] = toJsonValue(value.email);
  if (value.email_verified != 0) obj["emailVerified"] = toJsonValue(value.email_verified);
  if (!value.bio.empty()) obj["bio"] = toJsonValue(value.bio);
  if (value.banner) obj["banner"] = toJsonValue(*value.banner);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.totp_enabled != 0) obj["totpEnabled"] = toJsonValue(value.totp_enabled);
  if (value.passkey_count != 0) obj["passkeyCount"] = toJsonValue(value.passkey_count);
  if (value.has_password != 0) obj["hasPassword"] = toJsonValue(value.has_password);
  if (!value.roles.empty()) obj["roles"] = toJsonValue(value.roles);
  if (value.deletion_scheduled_at.seconds != 0 || value.deletion_scheduled_at.nanos != 0) obj["deletionScheduledAt"] = toJsonValue(value.deletion_scheduled_at);
  if (value.status) obj["status"] = toJsonValue(*value.status);
  if (!value.birthdate.empty()) obj["birthdate"] = toJsonValue(value.birthdate);
  if (!value.features.empty()) obj["features"] = toJsonValue(value.features);
  if (!value.locale.empty()) obj["locale"] = toJsonValue(value.locale);
  if (!value.time_zone.empty()) obj["timeZone"] = toJsonValue(value.time_zone);
  if (value.extras) obj["extras"] = toJsonValue(*value.extras);
  if (value.bot != 0) obj["bot"] = toJsonValue(value.bot);
  if (value.bot_owner) obj["botOwner"] = toJsonValue(*value.bot_owner);
  if (!value.school_name.empty()) obj["schoolName"] = toJsonValue(value.school_name);
  if (value.minor != 0) obj["minor"] = toJsonValue(value.minor);
  if (value.too_young != 0) obj["tooYoung"] = toJsonValue(value.too_young);
  if (value.too_young_until.seconds != 0 || value.too_young_until.nanos != 0) obj["tooYoungUntil"] = toJsonValue(value.too_young_until);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Me& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("email")) fromJsonValue(json["email"], out.email);
  if (json.contains("emailVerified")) fromJsonValue(json["emailVerified"], out.email_verified);
  if (json.contains("bio")) fromJsonValue(json["bio"], out.bio);
  if (json.contains("banner")) fromJsonValue(json["banner"], out.banner);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("totpEnabled")) fromJsonValue(json["totpEnabled"], out.totp_enabled);
  if (json.contains("passkeyCount")) fromJsonValue(json["passkeyCount"], out.passkey_count);
  if (json.contains("hasPassword")) fromJsonValue(json["hasPassword"], out.has_password);
  if (json.contains("roles")) fromJsonValue(json["roles"], out.roles);
  if (json.contains("deletionScheduledAt")) fromJsonValue(json["deletionScheduledAt"], out.deletion_scheduled_at);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("birthdate")) fromJsonValue(json["birthdate"], out.birthdate);
  if (json.contains("features")) fromJsonValue(json["features"], out.features);
  if (json.contains("locale")) fromJsonValue(json["locale"], out.locale);
  if (json.contains("timeZone")) fromJsonValue(json["timeZone"], out.time_zone);
  if (json.contains("extras")) fromJsonValue(json["extras"], out.extras);
  if (json.contains("bot")) fromJsonValue(json["bot"], out.bot);
  if (json.contains("botOwner")) fromJsonValue(json["botOwner"], out.bot_owner);
  if (json.contains("schoolName")) fromJsonValue(json["schoolName"], out.school_name);
  if (json.contains("minor")) fromJsonValue(json["minor"], out.minor);
  if (json.contains("tooYoung")) fromJsonValue(json["tooYoung"], out.too_young);
  if (json.contains("tooYoungUntil")) fromJsonValue(json["tooYoungUntil"], out.too_young_until);
}
inline bool operator==(const ::tokuly::identity::v1::Me& a, const ::tokuly::identity::v1::Me& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::Me& a, const ::tokuly::identity::v1::Me& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Me::FeaturesEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (value.value != 0) obj["value"] = toJsonValue(value.value);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Me::FeaturesEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("value")) fromJsonValue(json["value"], out.value);
}
inline bool operator==(const ::tokuly::identity::v1::Me::FeaturesEntry& a, const ::tokuly::identity::v1::Me::FeaturesEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::Me::FeaturesEntry& a, const ::tokuly::identity::v1::Me::FeaturesEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::NowPlaying& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.provider.empty()) obj["provider"] = toJsonValue(value.provider);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.artist.empty()) obj["artist"] = toJsonValue(value.artist);
  if (!value.album.empty()) obj["album"] = toJsonValue(value.album);
  if (!value.artwork_url.empty()) obj["artworkUrl"] = toJsonValue(value.artwork_url);
  if (!value.track_url.empty()) obj["trackUrl"] = toJsonValue(value.track_url);
  if (value.duration_ms != 0) obj["durationMs"] = toJsonValue(value.duration_ms);
  if (value.progress_ms != 0) obj["progressMs"] = toJsonValue(value.progress_ms);
  if (value.playing != 0) obj["playing"] = toJsonValue(value.playing);
  if (value.updated_at.seconds != 0 || value.updated_at.nanos != 0) obj["updatedAt"] = toJsonValue(value.updated_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::NowPlaying& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("artist")) fromJsonValue(json["artist"], out.artist);
  if (json.contains("album")) fromJsonValue(json["album"], out.album);
  if (json.contains("artworkUrl")) fromJsonValue(json["artworkUrl"], out.artwork_url);
  if (json.contains("trackUrl")) fromJsonValue(json["trackUrl"], out.track_url);
  if (json.contains("durationMs")) fromJsonValue(json["durationMs"], out.duration_ms);
  if (json.contains("progressMs")) fromJsonValue(json["progressMs"], out.progress_ms);
  if (json.contains("playing")) fromJsonValue(json["playing"], out.playing);
  if (json.contains("updatedAt")) fromJsonValue(json["updatedAt"], out.updated_at);
}
inline bool operator==(const ::tokuly::identity::v1::NowPlaying& a, const ::tokuly::identity::v1::NowPlaying& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::NowPlaying& a, const ::tokuly::identity::v1::NowPlaying& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Oshi& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Oshi& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::identity::v1::Oshi& a, const ::tokuly::identity::v1::Oshi& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::Oshi& a, const ::tokuly::identity::v1::Oshi& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::OshiInput& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.image_asset_id) obj["imageAssetId"] = toJsonValue(*value.image_asset_id);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::OshiInput& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("imageAssetId")) fromJsonValue(json["imageAssetId"], out.image_asset_id);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::identity::v1::OshiInput& a, const ::tokuly::identity::v1::OshiInput& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::OshiInput& a, const ::tokuly::identity::v1::OshiInput& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::OshiList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::OshiList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
}
inline bool operator==(const ::tokuly::identity::v1::OshiList& a, const ::tokuly::identity::v1::OshiList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::OshiList& a, const ::tokuly::identity::v1::OshiList& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Passkey& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.last_used_at.seconds != 0 || value.last_used_at.nanos != 0) obj["lastUsedAt"] = toJsonValue(value.last_used_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Passkey& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("lastUsedAt")) fromJsonValue(json["lastUsedAt"], out.last_used_at);
}
inline bool operator==(const ::tokuly::identity::v1::Passkey& a, const ::tokuly::identity::v1::Passkey& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::Passkey& a, const ::tokuly::identity::v1::Passkey& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::PinSongRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.track.empty()) obj["track"] = toJsonValue(value.track);
  if (value.clear != 0) obj["clear"] = toJsonValue(value.clear);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::PinSongRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("track")) fromJsonValue(json["track"], out.track);
  if (json.contains("clear")) fromJsonValue(json["clear"], out.clear);
}
inline bool operator==(const ::tokuly::identity::v1::PinSongRequest& a, const ::tokuly::identity::v1::PinSongRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::PinSongRequest& a, const ::tokuly::identity::v1::PinSongRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::PinSongResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.song) obj["song"] = toJsonValue(*value.song);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::PinSongResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("song")) fromJsonValue(json["song"], out.song);
}
inline bool operator==(const ::tokuly::identity::v1::PinSongResponse& a, const ::tokuly::identity::v1::PinSongResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::PinSongResponse& a, const ::tokuly::identity::v1::PinSongResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::PinnedSong& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.provider.empty()) obj["provider"] = toJsonValue(value.provider);
  if (!value.track_id.empty()) obj["trackId"] = toJsonValue(value.track_id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.artist.empty()) obj["artist"] = toJsonValue(value.artist);
  if (!value.album.empty()) obj["album"] = toJsonValue(value.album);
  if (!value.artwork_url.empty()) obj["artworkUrl"] = toJsonValue(value.artwork_url);
  if (!value.track_url.empty()) obj["trackUrl"] = toJsonValue(value.track_url);
  if (value.pinned_at.seconds != 0 || value.pinned_at.nanos != 0) obj["pinnedAt"] = toJsonValue(value.pinned_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::PinnedSong& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("provider")) fromJsonValue(json["provider"], out.provider);
  if (json.contains("trackId")) fromJsonValue(json["trackId"], out.track_id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("artist")) fromJsonValue(json["artist"], out.artist);
  if (json.contains("album")) fromJsonValue(json["album"], out.album);
  if (json.contains("artworkUrl")) fromJsonValue(json["artworkUrl"], out.artwork_url);
  if (json.contains("trackUrl")) fromJsonValue(json["trackUrl"], out.track_url);
  if (json.contains("pinnedAt")) fromJsonValue(json["pinnedAt"], out.pinned_at);
}
inline bool operator==(const ::tokuly::identity::v1::PinnedSong& a, const ::tokuly::identity::v1::PinnedSong& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::PinnedSong& a, const ::tokuly::identity::v1::PinnedSong& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::PollDeviceLoginRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.device_code.empty()) obj["deviceCode"] = toJsonValue(value.device_code);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::PollDeviceLoginRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("deviceCode")) fromJsonValue(json["deviceCode"], out.device_code);
}
inline bool operator==(const ::tokuly::identity::v1::PollDeviceLoginRequest& a, const ::tokuly::identity::v1::PollDeviceLoginRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::PollDeviceLoginRequest& a, const ::tokuly::identity::v1::PollDeviceLoginRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::PollDeviceLoginResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.status) != 0) obj["status"] = toJsonValue(value.status);
  if (value.auth) obj["auth"] = toJsonValue(*value.auth);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::PollDeviceLoginResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("auth")) fromJsonValue(json["auth"], out.auth);
}
inline bool operator==(const ::tokuly::identity::v1::PollDeviceLoginResponse& a, const ::tokuly::identity::v1::PollDeviceLoginResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::PollDeviceLoginResponse& a, const ::tokuly::identity::v1::PollDeviceLoginResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::PrivacySettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.friend_requests_from) != 0) obj["friendRequestsFrom"] = toJsonValue(value.friend_requests_from);
  if (static_cast<int32_t>(value.friend_list_visible_to) != 0) obj["friendListVisibleTo"] = toJsonValue(value.friend_list_visible_to);
  if (static_cast<int32_t>(value.footprints_visible_to) != 0) obj["footprintsVisibleTo"] = toJsonValue(value.footprints_visible_to);
  if (value.nearby_discoverable != 0) obj["nearbyDiscoverable"] = toJsonValue(value.nearby_discoverable);
  if (value.share_battery != 0) obj["shareBattery"] = toJsonValue(value.share_battery);
  if (value.share_activity != 0) obj["shareActivity"] = toJsonValue(value.share_activity);
  if (value.share_online_status != 0) obj["shareOnlineStatus"] = toJsonValue(value.share_online_status);
  if (value.share_place_labels != 0) obj["sharePlaceLabels"] = toJsonValue(value.share_place_labels);
  if (value.share_now_playing != 0) obj["shareNowPlaying"] = toJsonValue(value.share_now_playing);
  if (value.location_history_days != 0) obj["locationHistoryDays"] = toJsonValue(value.location_history_days);
  if (value.record_history != 0) obj["recordHistory"] = toJsonValue(value.record_history);
  if (value.share_views != 0) obj["shareViews"] = toJsonValue(value.share_views);
  if (static_cast<int32_t>(value.direct_messages_from) != 0) obj["directMessagesFrom"] = toJsonValue(value.direct_messages_from);
  if (static_cast<int32_t>(value.calls_from) != 0) obj["callsFrom"] = toJsonValue(value.calls_from);
  if (static_cast<int32_t>(value.default_note_visibility) != 0) obj["defaultNoteVisibility"] = toJsonValue(value.default_note_visibility);
  if (static_cast<int32_t>(value.birthday_visible_to) != 0) obj["birthdayVisibleTo"] = toJsonValue(value.birthday_visible_to);
  if (value.birthday_show_year != 0) obj["birthdayShowYear"] = toJsonValue(value.birthday_show_year);
  if (static_cast<int32_t>(value.discoverable_to) != 0) obj["discoverableTo"] = toJsonValue(value.discoverable_to);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::PrivacySettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("friendRequestsFrom")) fromJsonValue(json["friendRequestsFrom"], out.friend_requests_from);
  if (json.contains("friendListVisibleTo")) fromJsonValue(json["friendListVisibleTo"], out.friend_list_visible_to);
  if (json.contains("footprintsVisibleTo")) fromJsonValue(json["footprintsVisibleTo"], out.footprints_visible_to);
  if (json.contains("nearbyDiscoverable")) fromJsonValue(json["nearbyDiscoverable"], out.nearby_discoverable);
  if (json.contains("shareBattery")) fromJsonValue(json["shareBattery"], out.share_battery);
  if (json.contains("shareActivity")) fromJsonValue(json["shareActivity"], out.share_activity);
  if (json.contains("shareOnlineStatus")) fromJsonValue(json["shareOnlineStatus"], out.share_online_status);
  if (json.contains("sharePlaceLabels")) fromJsonValue(json["sharePlaceLabels"], out.share_place_labels);
  if (json.contains("shareNowPlaying")) fromJsonValue(json["shareNowPlaying"], out.share_now_playing);
  if (json.contains("locationHistoryDays")) fromJsonValue(json["locationHistoryDays"], out.location_history_days);
  if (json.contains("recordHistory")) fromJsonValue(json["recordHistory"], out.record_history);
  if (json.contains("shareViews")) fromJsonValue(json["shareViews"], out.share_views);
  if (json.contains("directMessagesFrom")) fromJsonValue(json["directMessagesFrom"], out.direct_messages_from);
  if (json.contains("callsFrom")) fromJsonValue(json["callsFrom"], out.calls_from);
  if (json.contains("defaultNoteVisibility")) fromJsonValue(json["defaultNoteVisibility"], out.default_note_visibility);
  if (json.contains("birthdayVisibleTo")) fromJsonValue(json["birthdayVisibleTo"], out.birthday_visible_to);
  if (json.contains("birthdayShowYear")) fromJsonValue(json["birthdayShowYear"], out.birthday_show_year);
  if (json.contains("discoverableTo")) fromJsonValue(json["discoverableTo"], out.discoverable_to);
}
inline bool operator==(const ::tokuly::identity::v1::PrivacySettings& a, const ::tokuly::identity::v1::PrivacySettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::PrivacySettings& a, const ::tokuly::identity::v1::PrivacySettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Profile& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (!value.bio.empty()) obj["bio"] = toJsonValue(value.bio);
  if (value.banner) obj["banner"] = toJsonValue(*value.banner);
  if (value.joined_at.seconds != 0 || value.joined_at.nanos != 0) obj["joinedAt"] = toJsonValue(value.joined_at);
  if (value.status) obj["status"] = toJsonValue(*value.status);
  if (static_cast<int32_t>(value.relationship) != 0) obj["relationship"] = toJsonValue(value.relationship);
  if (value.stats) obj["stats"] = toJsonValue(*value.stats);
  if (value.now_playing) obj["nowPlaying"] = toJsonValue(*value.now_playing);
  if (value.distance_meters) obj["distanceMeters"] = toJsonValue(*value.distance_meters);
  if (!value.mutual_friends.empty()) obj["mutualFriends"] = toJsonValue(value.mutual_friends);
  if (value.mutual_friend_count != 0) obj["mutualFriendCount"] = toJsonValue(value.mutual_friend_count);
  if (value.friends_since.seconds != 0 || value.friends_since.nanos != 0) obj["friendsSince"] = toJsonValue(value.friends_since);
  if (value.best_friend != 0) obj["bestFriend"] = toJsonValue(value.best_friend);
  if (!value.school_name.empty()) obj["schoolName"] = toJsonValue(value.school_name);
  if (!value.cards.empty()) obj["cards"] = toJsonValue(value.cards);
  if (value.extras) obj["extras"] = toJsonValue(*value.extras);
  if (value.bot != 0) obj["bot"] = toJsonValue(value.bot);
  if (value.bot_owner) obj["botOwner"] = toJsonValue(*value.bot_owner);
  if (value.birthday) obj["birthday"] = toJsonValue(*value.birthday);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Profile& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("bio")) fromJsonValue(json["bio"], out.bio);
  if (json.contains("banner")) fromJsonValue(json["banner"], out.banner);
  if (json.contains("joinedAt")) fromJsonValue(json["joinedAt"], out.joined_at);
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
  if (json.contains("relationship")) fromJsonValue(json["relationship"], out.relationship);
  if (json.contains("stats")) fromJsonValue(json["stats"], out.stats);
  if (json.contains("nowPlaying")) fromJsonValue(json["nowPlaying"], out.now_playing);
  if (json.contains("distanceMeters")) fromJsonValue(json["distanceMeters"], out.distance_meters);
  if (json.contains("mutualFriends")) fromJsonValue(json["mutualFriends"], out.mutual_friends);
  if (json.contains("mutualFriendCount")) fromJsonValue(json["mutualFriendCount"], out.mutual_friend_count);
  if (json.contains("friendsSince")) fromJsonValue(json["friendsSince"], out.friends_since);
  if (json.contains("bestFriend")) fromJsonValue(json["bestFriend"], out.best_friend);
  if (json.contains("schoolName")) fromJsonValue(json["schoolName"], out.school_name);
  if (json.contains("cards")) fromJsonValue(json["cards"], out.cards);
  if (json.contains("extras")) fromJsonValue(json["extras"], out.extras);
  if (json.contains("bot")) fromJsonValue(json["bot"], out.bot);
  if (json.contains("botOwner")) fromJsonValue(json["botOwner"], out.bot_owner);
  if (json.contains("birthday")) fromJsonValue(json["birthday"], out.birthday);
}
inline bool operator==(const ::tokuly::identity::v1::Profile& a, const ::tokuly::identity::v1::Profile& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::Profile& a, const ::tokuly::identity::v1::Profile& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileCard& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.kind.empty()) obj["kind"] = toJsonValue(value.kind);
  if (value.title) obj["title"] = toJsonValue(*value.title);
  if (value.text) obj["text"] = toJsonValue(*value.text);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  if (!value.data.empty()) obj["data"] = toJsonValue(value.data);
  if (value.order != 0) obj["order"] = toJsonValue(value.order);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileCard& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
  if (json.contains("data")) fromJsonValue(json["data"], out.data);
  if (json.contains("order")) fromJsonValue(json["order"], out.order);
}
inline bool operator==(const ::tokuly::identity::v1::ProfileCard& a, const ::tokuly::identity::v1::ProfileCard& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfileCard& a, const ::tokuly::identity::v1::ProfileCard& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileCard::DataEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (!value.value.empty()) obj["value"] = toJsonValue(value.value);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileCard::DataEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("value")) fromJsonValue(json["value"], out.value);
}
inline bool operator==(const ::tokuly::identity::v1::ProfileCard::DataEntry& a, const ::tokuly::identity::v1::ProfileCard::DataEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfileCard::DataEntry& a, const ::tokuly::identity::v1::ProfileCard::DataEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileExtras& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.mbti.empty()) obj["mbti"] = toJsonValue(value.mbti);
  if (static_cast<int32_t>(value.blood_type) != 0) obj["bloodType"] = toJsonValue(value.blood_type);
  if (!value.pronouns.empty()) obj["pronouns"] = toJsonValue(value.pronouns);
  if (static_cast<int32_t>(value.zodiac) != 0) obj["zodiac"] = toJsonValue(value.zodiac);
  if (!value.oshi.empty()) obj["oshi"] = toJsonValue(value.oshi);
  if (!value.tags.empty()) obj["tags"] = toJsonValue(value.tags);
  if (!value.links.empty()) obj["links"] = toJsonValue(value.links);
  if (!value.long_bio.empty()) obj["longBio"] = toJsonValue(value.long_bio);
  if (value.theme) obj["theme"] = toJsonValue(*value.theme);
  if (value.pinned_song) obj["pinnedSong"] = toJsonValue(*value.pinned_song);
  if (!value.qa_cards.empty()) obj["qaCards"] = toJsonValue(value.qa_cards);
  if (value.visibility) obj["visibility"] = toJsonValue(*value.visibility);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileExtras& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("mbti")) fromJsonValue(json["mbti"], out.mbti);
  if (json.contains("bloodType")) fromJsonValue(json["bloodType"], out.blood_type);
  if (json.contains("pronouns")) fromJsonValue(json["pronouns"], out.pronouns);
  if (json.contains("zodiac")) fromJsonValue(json["zodiac"], out.zodiac);
  if (json.contains("oshi")) fromJsonValue(json["oshi"], out.oshi);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("links")) fromJsonValue(json["links"], out.links);
  if (json.contains("longBio")) fromJsonValue(json["longBio"], out.long_bio);
  if (json.contains("theme")) fromJsonValue(json["theme"], out.theme);
  if (json.contains("pinnedSong")) fromJsonValue(json["pinnedSong"], out.pinned_song);
  if (json.contains("qaCards")) fromJsonValue(json["qaCards"], out.qa_cards);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
}
inline bool operator==(const ::tokuly::identity::v1::ProfileExtras& a, const ::tokuly::identity::v1::ProfileExtras& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfileExtras& a, const ::tokuly::identity::v1::ProfileExtras& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileFieldVisibility& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.mbti) != 0) obj["mbti"] = toJsonValue(value.mbti);
  if (static_cast<int32_t>(value.blood_type) != 0) obj["bloodType"] = toJsonValue(value.blood_type);
  if (static_cast<int32_t>(value.pronouns) != 0) obj["pronouns"] = toJsonValue(value.pronouns);
  if (static_cast<int32_t>(value.zodiac) != 0) obj["zodiac"] = toJsonValue(value.zodiac);
  if (static_cast<int32_t>(value.oshi) != 0) obj["oshi"] = toJsonValue(value.oshi);
  if (static_cast<int32_t>(value.tags) != 0) obj["tags"] = toJsonValue(value.tags);
  if (static_cast<int32_t>(value.links) != 0) obj["links"] = toJsonValue(value.links);
  if (static_cast<int32_t>(value.long_bio) != 0) obj["longBio"] = toJsonValue(value.long_bio);
  if (static_cast<int32_t>(value.pinned_song) != 0) obj["pinnedSong"] = toJsonValue(value.pinned_song);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileFieldVisibility& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("mbti")) fromJsonValue(json["mbti"], out.mbti);
  if (json.contains("bloodType")) fromJsonValue(json["bloodType"], out.blood_type);
  if (json.contains("pronouns")) fromJsonValue(json["pronouns"], out.pronouns);
  if (json.contains("zodiac")) fromJsonValue(json["zodiac"], out.zodiac);
  if (json.contains("oshi")) fromJsonValue(json["oshi"], out.oshi);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("links")) fromJsonValue(json["links"], out.links);
  if (json.contains("longBio")) fromJsonValue(json["longBio"], out.long_bio);
  if (json.contains("pinnedSong")) fromJsonValue(json["pinnedSong"], out.pinned_song);
}
inline bool operator==(const ::tokuly::identity::v1::ProfileFieldVisibility& a, const ::tokuly::identity::v1::ProfileFieldVisibility& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfileFieldVisibility& a, const ::tokuly::identity::v1::ProfileFieldVisibility& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileLink& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  if (value.verified != 0) obj["verified"] = toJsonValue(value.verified);
  if (value.verified_at.seconds != 0 || value.verified_at.nanos != 0) obj["verifiedAt"] = toJsonValue(value.verified_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileLink& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
  if (json.contains("verified")) fromJsonValue(json["verified"], out.verified);
  if (json.contains("verifiedAt")) fromJsonValue(json["verifiedAt"], out.verified_at);
}
inline bool operator==(const ::tokuly::identity::v1::ProfileLink& a, const ::tokuly::identity::v1::ProfileLink& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfileLink& a, const ::tokuly::identity::v1::ProfileLink& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileLinkInput& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.url.empty()) obj["url"] = toJsonValue(value.url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileLinkInput& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("url")) fromJsonValue(json["url"], out.url);
}
inline bool operator==(const ::tokuly::identity::v1::ProfileLinkInput& a, const ::tokuly::identity::v1::ProfileLinkInput& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfileLinkInput& a, const ::tokuly::identity::v1::ProfileLinkInput& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileLinkList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileLinkList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
}
inline bool operator==(const ::tokuly::identity::v1::ProfileLinkList& a, const ::tokuly::identity::v1::ProfileLinkList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfileLinkList& a, const ::tokuly::identity::v1::ProfileLinkList& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfilePrompt& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.question) obj["question"] = toJsonValue(*value.question);
  if (!value.group.empty()) obj["group"] = toJsonValue(value.group);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfilePrompt& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
  if (json.contains("group")) fromJsonValue(json["group"], out.group);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::identity::v1::ProfilePrompt& a, const ::tokuly::identity::v1::ProfilePrompt& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfilePrompt& a, const ::tokuly::identity::v1::ProfilePrompt& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileQaCard& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.prompt_id.empty()) obj["promptId"] = toJsonValue(value.prompt_id);
  if (value.question) obj["question"] = toJsonValue(*value.question);
  if (!value.answer.empty()) obj["answer"] = toJsonValue(value.answer);
  if (value.hidden != 0) obj["hidden"] = toJsonValue(value.hidden);
  if (value.audience) obj["audience"] = toJsonValue(*value.audience);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileQaCard& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("promptId")) fromJsonValue(json["promptId"], out.prompt_id);
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
  if (json.contains("answer")) fromJsonValue(json["answer"], out.answer);
  if (json.contains("hidden")) fromJsonValue(json["hidden"], out.hidden);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
}
inline bool operator==(const ::tokuly::identity::v1::ProfileQaCard& a, const ::tokuly::identity::v1::ProfileQaCard& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfileQaCard& a, const ::tokuly::identity::v1::ProfileQaCard& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileQaCardInput& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.prompt_id.empty()) obj["promptId"] = toJsonValue(value.prompt_id);
  if (!value.question.empty()) obj["question"] = toJsonValue(value.question);
  if (!value.answer.empty()) obj["answer"] = toJsonValue(value.answer);
  if (value.hidden != 0) obj["hidden"] = toJsonValue(value.hidden);
  if (value.audience) obj["audience"] = toJsonValue(*value.audience);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileQaCardInput& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("promptId")) fromJsonValue(json["promptId"], out.prompt_id);
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
  if (json.contains("answer")) fromJsonValue(json["answer"], out.answer);
  if (json.contains("hidden")) fromJsonValue(json["hidden"], out.hidden);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
}
inline bool operator==(const ::tokuly::identity::v1::ProfileQaCardInput& a, const ::tokuly::identity::v1::ProfileQaCardInput& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfileQaCardInput& a, const ::tokuly::identity::v1::ProfileQaCardInput& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileQaCardList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileQaCardList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
}
inline bool operator==(const ::tokuly::identity::v1::ProfileQaCardList& a, const ::tokuly::identity::v1::ProfileQaCardList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfileQaCardList& a, const ::tokuly::identity::v1::ProfileQaCardList& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileStats& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.friend_count != 0) obj["friendCount"] = toJsonValue(value.friend_count);
  if (value.intro_count != 0) obj["introCount"] = toJsonValue(value.intro_count);
  if (value.profile_view_count != 0) obj["profileViewCount"] = toJsonValue(value.profile_view_count);
  if (value.note_count != 0) obj["noteCount"] = toJsonValue(value.note_count);
  if (value.bump_count != 0) obj["bumpCount"] = toJsonValue(value.bump_count);
  if (value.explored_percent != 0) obj["exploredPercent"] = toJsonValue(value.explored_percent);
  if (value.visited_country_count != 0) obj["visitedCountryCount"] = toJsonValue(value.visited_country_count);
  if (value.stamp_pack_count != 0) obj["stampPackCount"] = toJsonValue(value.stamp_pack_count);
  if (value.days_since_joined != 0) obj["daysSinceJoined"] = toJsonValue(value.days_since_joined);
  if (value.follower_count != 0) obj["followerCount"] = toJsonValue(value.follower_count);
  if (value.following_count != 0) obj["followingCount"] = toJsonValue(value.following_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileStats& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("friendCount")) fromJsonValue(json["friendCount"], out.friend_count);
  if (json.contains("introCount")) fromJsonValue(json["introCount"], out.intro_count);
  if (json.contains("profileViewCount")) fromJsonValue(json["profileViewCount"], out.profile_view_count);
  if (json.contains("noteCount")) fromJsonValue(json["noteCount"], out.note_count);
  if (json.contains("bumpCount")) fromJsonValue(json["bumpCount"], out.bump_count);
  if (json.contains("exploredPercent")) fromJsonValue(json["exploredPercent"], out.explored_percent);
  if (json.contains("visitedCountryCount")) fromJsonValue(json["visitedCountryCount"], out.visited_country_count);
  if (json.contains("stampPackCount")) fromJsonValue(json["stampPackCount"], out.stamp_pack_count);
  if (json.contains("daysSinceJoined")) fromJsonValue(json["daysSinceJoined"], out.days_since_joined);
  if (json.contains("followerCount")) fromJsonValue(json["followerCount"], out.follower_count);
  if (json.contains("followingCount")) fromJsonValue(json["followingCount"], out.following_count);
}
inline bool operator==(const ::tokuly::identity::v1::ProfileStats& a, const ::tokuly::identity::v1::ProfileStats& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfileStats& a, const ::tokuly::identity::v1::ProfileStats& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileTag& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileTag& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
}
inline bool operator==(const ::tokuly::identity::v1::ProfileTag& a, const ::tokuly::identity::v1::ProfileTag& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfileTag& a, const ::tokuly::identity::v1::ProfileTag& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileTagList& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.items.empty()) obj["items"] = toJsonValue(value.items);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileTagList& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("items")) fromJsonValue(json["items"], out.items);
}
inline bool operator==(const ::tokuly::identity::v1::ProfileTagList& a, const ::tokuly::identity::v1::ProfileTagList& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfileTagList& a, const ::tokuly::identity::v1::ProfileTagList& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileTheme& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.color.empty()) obj["color"] = toJsonValue(value.color);
  if (static_cast<int32_t>(value.style) != 0) obj["style"] = toJsonValue(value.style);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileTheme& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("color")) fromJsonValue(json["color"], out.color);
  if (json.contains("style")) fromJsonValue(json["style"], out.style);
}
inline bool operator==(const ::tokuly::identity::v1::ProfileTheme& a, const ::tokuly::identity::v1::ProfileTheme& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfileTheme& a, const ::tokuly::identity::v1::ProfileTheme& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ProfileViewer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.viewed_at.seconds != 0 || value.viewed_at.nanos != 0) obj["viewedAt"] = toJsonValue(value.viewed_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ProfileViewer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("viewedAt")) fromJsonValue(json["viewedAt"], out.viewed_at);
}
inline bool operator==(const ::tokuly::identity::v1::ProfileViewer& a, const ::tokuly::identity::v1::ProfileViewer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ProfileViewer& a, const ::tokuly::identity::v1::ProfileViewer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RecheckProfileLinksRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RecheckProfileLinksRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::RecheckProfileLinksRequest& a, const ::tokuly::identity::v1::RecheckProfileLinksRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RecheckProfileLinksRequest& a, const ::tokuly::identity::v1::RecheckProfileLinksRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RecheckProfileLinksResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RecheckProfileLinksResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::RecheckProfileLinksResponse& a, const ::tokuly::identity::v1::RecheckProfileLinksResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RecheckProfileLinksResponse& a, const ::tokuly::identity::v1::RecheckProfileLinksResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RecordProfileViewRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RecordProfileViewRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::identity::v1::RecordProfileViewRequest& a, const ::tokuly::identity::v1::RecordProfileViewRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RecordProfileViewRequest& a, const ::tokuly::identity::v1::RecordProfileViewRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RecordProfileViewResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RecordProfileViewResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::RecordProfileViewResponse& a, const ::tokuly::identity::v1::RecordProfileViewResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RecordProfileViewResponse& a, const ::tokuly::identity::v1::RecordProfileViewResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RefreshTokenRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.refresh_token.empty()) obj["refreshToken"] = toJsonValue(value.refresh_token);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RefreshTokenRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("refreshToken")) fromJsonValue(json["refreshToken"], out.refresh_token);
}
inline bool operator==(const ::tokuly::identity::v1::RefreshTokenRequest& a, const ::tokuly::identity::v1::RefreshTokenRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RefreshTokenRequest& a, const ::tokuly::identity::v1::RefreshTokenRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RemoveDeviceAccountRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.session_id.empty()) obj["sessionId"] = toJsonValue(value.session_id);
  if (!value.refresh_token.empty()) obj["refreshToken"] = toJsonValue(value.refresh_token);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RemoveDeviceAccountRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sessionId")) fromJsonValue(json["sessionId"], out.session_id);
  if (json.contains("refreshToken")) fromJsonValue(json["refreshToken"], out.refresh_token);
}
inline bool operator==(const ::tokuly::identity::v1::RemoveDeviceAccountRequest& a, const ::tokuly::identity::v1::RemoveDeviceAccountRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RemoveDeviceAccountRequest& a, const ::tokuly::identity::v1::RemoveDeviceAccountRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RemoveDeviceAccountResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RemoveDeviceAccountResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::RemoveDeviceAccountResponse& a, const ::tokuly::identity::v1::RemoveDeviceAccountResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RemoveDeviceAccountResponse& a, const ::tokuly::identity::v1::RemoveDeviceAccountResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestAccountDeletionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.current_password.empty()) obj["currentPassword"] = toJsonValue(value.current_password);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestAccountDeletionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("currentPassword")) fromJsonValue(json["currentPassword"], out.current_password);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::identity::v1::RequestAccountDeletionRequest& a, const ::tokuly::identity::v1::RequestAccountDeletionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RequestAccountDeletionRequest& a, const ::tokuly::identity::v1::RequestAccountDeletionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestAccountDeletionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.deletion_scheduled_at.seconds != 0 || value.deletion_scheduled_at.nanos != 0) obj["deletionScheduledAt"] = toJsonValue(value.deletion_scheduled_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestAccountDeletionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("deletionScheduledAt")) fromJsonValue(json["deletionScheduledAt"], out.deletion_scheduled_at);
}
inline bool operator==(const ::tokuly::identity::v1::RequestAccountDeletionResponse& a, const ::tokuly::identity::v1::RequestAccountDeletionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RequestAccountDeletionResponse& a, const ::tokuly::identity::v1::RequestAccountDeletionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestDataExportRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestDataExportRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::RequestDataExportRequest& a, const ::tokuly::identity::v1::RequestDataExportRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RequestDataExportRequest& a, const ::tokuly::identity::v1::RequestDataExportRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestDataExportResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.export_id.empty()) obj["exportId"] = toJsonValue(value.export_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestDataExportResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("exportId")) fromJsonValue(json["exportId"], out.export_id);
}
inline bool operator==(const ::tokuly::identity::v1::RequestDataExportResponse& a, const ::tokuly::identity::v1::RequestDataExportResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RequestDataExportResponse& a, const ::tokuly::identity::v1::RequestDataExportResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestEmailVerificationRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestEmailVerificationRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::RequestEmailVerificationRequest& a, const ::tokuly::identity::v1::RequestEmailVerificationRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RequestEmailVerificationRequest& a, const ::tokuly::identity::v1::RequestEmailVerificationRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestEmailVerificationResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestEmailVerificationResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::RequestEmailVerificationResponse& a, const ::tokuly::identity::v1::RequestEmailVerificationResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RequestEmailVerificationResponse& a, const ::tokuly::identity::v1::RequestEmailVerificationResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestPasswordResetRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.email.empty()) obj["email"] = toJsonValue(value.email);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestPasswordResetRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("email")) fromJsonValue(json["email"], out.email);
}
inline bool operator==(const ::tokuly::identity::v1::RequestPasswordResetRequest& a, const ::tokuly::identity::v1::RequestPasswordResetRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RequestPasswordResetRequest& a, const ::tokuly::identity::v1::RequestPasswordResetRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RequestPasswordResetResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RequestPasswordResetResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::RequestPasswordResetResponse& a, const ::tokuly::identity::v1::RequestPasswordResetResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RequestPasswordResetResponse& a, const ::tokuly::identity::v1::RequestPasswordResetResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ResetPasswordRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.token.empty()) obj["token"] = toJsonValue(value.token);
  if (!value.new_password.empty()) obj["newPassword"] = toJsonValue(value.new_password);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ResetPasswordRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("token")) fromJsonValue(json["token"], out.token);
  if (json.contains("newPassword")) fromJsonValue(json["newPassword"], out.new_password);
}
inline bool operator==(const ::tokuly::identity::v1::ResetPasswordRequest& a, const ::tokuly::identity::v1::ResetPasswordRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ResetPasswordRequest& a, const ::tokuly::identity::v1::ResetPasswordRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ResetPasswordResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ResetPasswordResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::ResetPasswordResponse& a, const ::tokuly::identity::v1::ResetPasswordResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ResetPasswordResponse& a, const ::tokuly::identity::v1::ResetPasswordResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RevokeSessionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.session_id.empty()) obj["sessionId"] = toJsonValue(value.session_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RevokeSessionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sessionId")) fromJsonValue(json["sessionId"], out.session_id);
}
inline bool operator==(const ::tokuly::identity::v1::RevokeSessionRequest& a, const ::tokuly::identity::v1::RevokeSessionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RevokeSessionRequest& a, const ::tokuly::identity::v1::RevokeSessionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::RevokeSessionResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::RevokeSessionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::RevokeSessionResponse& a, const ::tokuly::identity::v1::RevokeSessionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::RevokeSessionResponse& a, const ::tokuly::identity::v1::RevokeSessionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SearchUsersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SearchUsersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::identity::v1::SearchUsersRequest& a, const ::tokuly::identity::v1::SearchUsersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::SearchUsersRequest& a, const ::tokuly::identity::v1::SearchUsersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SearchUsersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.results.empty()) obj["results"] = toJsonValue(value.results);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SearchUsersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("results")) fromJsonValue(json["results"], out.results);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::identity::v1::SearchUsersResponse& a, const ::tokuly::identity::v1::SearchUsersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::SearchUsersResponse& a, const ::tokuly::identity::v1::SearchUsersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SecurityEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.type.empty()) obj["type"] = toJsonValue(value.type);
  if (!value.ip.empty()) obj["ip"] = toJsonValue(value.ip);
  if (!value.device_name.empty()) obj["deviceName"] = toJsonValue(value.device_name);
  if (!value.location.empty()) obj["location"] = toJsonValue(value.location);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SecurityEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("type")) fromJsonValue(json["type"], out.type);
  if (json.contains("ip")) fromJsonValue(json["ip"], out.ip);
  if (json.contains("deviceName")) fromJsonValue(json["deviceName"], out.device_name);
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::identity::v1::SecurityEvent& a, const ::tokuly::identity::v1::SecurityEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::SecurityEvent& a, const ::tokuly::identity::v1::SecurityEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Session& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.client) obj["client"] = toJsonValue(*value.client);
  if (!value.ip.empty()) obj["ip"] = toJsonValue(value.ip);
  if (!value.location.empty()) obj["location"] = toJsonValue(value.location);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.last_active_at.seconds != 0 || value.last_active_at.nanos != 0) obj["lastActiveAt"] = toJsonValue(value.last_active_at);
  if (value.current != 0) obj["current"] = toJsonValue(value.current);
  if (value.added_by_switch != 0) obj["addedBySwitch"] = toJsonValue(value.added_by_switch);
  if (value.parked != 0) obj["parked"] = toJsonValue(value.parked);
  if (value.last_switched_at.seconds != 0 || value.last_switched_at.nanos != 0) obj["lastSwitchedAt"] = toJsonValue(value.last_switched_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Session& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("client")) fromJsonValue(json["client"], out.client);
  if (json.contains("ip")) fromJsonValue(json["ip"], out.ip);
  if (json.contains("location")) fromJsonValue(json["location"], out.location);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("lastActiveAt")) fromJsonValue(json["lastActiveAt"], out.last_active_at);
  if (json.contains("current")) fromJsonValue(json["current"], out.current);
  if (json.contains("addedBySwitch")) fromJsonValue(json["addedBySwitch"], out.added_by_switch);
  if (json.contains("parked")) fromJsonValue(json["parked"], out.parked);
  if (json.contains("lastSwitchedAt")) fromJsonValue(json["lastSwitchedAt"], out.last_switched_at);
}
inline bool operator==(const ::tokuly::identity::v1::Session& a, const ::tokuly::identity::v1::Session& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::Session& a, const ::tokuly::identity::v1::Session& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SetBirthdateRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.birthdate.empty()) obj["birthdate"] = toJsonValue(value.birthdate);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SetBirthdateRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("birthdate")) fromJsonValue(json["birthdate"], out.birthdate);
}
inline bool operator==(const ::tokuly::identity::v1::SetBirthdateRequest& a, const ::tokuly::identity::v1::SetBirthdateRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::SetBirthdateRequest& a, const ::tokuly::identity::v1::SetBirthdateRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SetBirthdateResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.me) obj["me"] = toJsonValue(*value.me);
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SetBirthdateResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("me")) fromJsonValue(json["me"], out.me);
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::identity::v1::SetBirthdateResponse& a, const ::tokuly::identity::v1::SetBirthdateResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::SetBirthdateResponse& a, const ::tokuly::identity::v1::SetBirthdateResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SetStatusRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.expires_in_seconds != 0) obj["expiresInSeconds"] = toJsonValue(value.expires_in_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SetStatusRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("expiresInSeconds")) fromJsonValue(json["expiresInSeconds"], out.expires_in_seconds);
}
inline bool operator==(const ::tokuly::identity::v1::SetStatusRequest& a, const ::tokuly::identity::v1::SetStatusRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::SetStatusRequest& a, const ::tokuly::identity::v1::SetStatusRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SetStatusResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.status) obj["status"] = toJsonValue(*value.status);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SetStatusResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("status")) fromJsonValue(json["status"], out.status);
}
inline bool operator==(const ::tokuly::identity::v1::SetStatusResponse& a, const ::tokuly::identity::v1::SetStatusResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::SetStatusResponse& a, const ::tokuly::identity::v1::SetStatusResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Settings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.privacy) obj["privacy"] = toJsonValue(*value.privacy);
  if (value.appearance) obj["appearance"] = toJsonValue(*value.appearance);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Settings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("privacy")) fromJsonValue(json["privacy"], out.privacy);
  if (json.contains("appearance")) fromJsonValue(json["appearance"], out.appearance);
}
inline bool operator==(const ::tokuly::identity::v1::Settings& a, const ::tokuly::identity::v1::Settings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::Settings& a, const ::tokuly::identity::v1::Settings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SignInRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.identifier.empty()) obj["identifier"] = toJsonValue(value.identifier);
  if (!value.password.empty()) obj["password"] = toJsonValue(value.password);
  if (!value.totp_code.empty()) obj["totpCode"] = toJsonValue(value.totp_code);
  if (value.client) obj["client"] = toJsonValue(*value.client);
  if (value.add_account != 0) obj["addAccount"] = toJsonValue(value.add_account);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SignInRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("identifier")) fromJsonValue(json["identifier"], out.identifier);
  if (json.contains("password")) fromJsonValue(json["password"], out.password);
  if (json.contains("totpCode")) fromJsonValue(json["totpCode"], out.totp_code);
  if (json.contains("client")) fromJsonValue(json["client"], out.client);
  if (json.contains("addAccount")) fromJsonValue(json["addAccount"], out.add_account);
}
inline bool operator==(const ::tokuly::identity::v1::SignInRequest& a, const ::tokuly::identity::v1::SignInRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::SignInRequest& a, const ::tokuly::identity::v1::SignInRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SignOutRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.all_sessions != 0) obj["allSessions"] = toJsonValue(value.all_sessions);
  if (value.all_accounts_on_device != 0) obj["allAccountsOnDevice"] = toJsonValue(value.all_accounts_on_device);
  if (!value.parked_refresh_tokens.empty()) obj["parkedRefreshTokens"] = toJsonValue(value.parked_refresh_tokens);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SignOutRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("allSessions")) fromJsonValue(json["allSessions"], out.all_sessions);
  if (json.contains("allAccountsOnDevice")) fromJsonValue(json["allAccountsOnDevice"], out.all_accounts_on_device);
  if (json.contains("parkedRefreshTokens")) fromJsonValue(json["parkedRefreshTokens"], out.parked_refresh_tokens);
}
inline bool operator==(const ::tokuly::identity::v1::SignOutRequest& a, const ::tokuly::identity::v1::SignOutRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::SignOutRequest& a, const ::tokuly::identity::v1::SignOutRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SignOutResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SignOutResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::identity::v1::SignOutResponse& a, const ::tokuly::identity::v1::SignOutResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::SignOutResponse& a, const ::tokuly::identity::v1::SignOutResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SignUpRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.email.empty()) obj["email"] = toJsonValue(value.email);
  if (!value.password.empty()) obj["password"] = toJsonValue(value.password);
  if (!value.handle.empty()) obj["handle"] = toJsonValue(value.handle);
  if (!value.display_name.empty()) obj["displayName"] = toJsonValue(value.display_name);
  if (!value.birthdate.empty()) obj["birthdate"] = toJsonValue(value.birthdate);
  if (value.client) obj["client"] = toJsonValue(*value.client);
  if (!value.invite_code.empty()) obj["inviteCode"] = toJsonValue(value.invite_code);
  if (value.accept_terms != 0) obj["acceptTerms"] = toJsonValue(value.accept_terms);
  if (value.add_account != 0) obj["addAccount"] = toJsonValue(value.add_account);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SignUpRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("email")) fromJsonValue(json["email"], out.email);
  if (json.contains("password")) fromJsonValue(json["password"], out.password);
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
  if (json.contains("displayName")) fromJsonValue(json["displayName"], out.display_name);
  if (json.contains("birthdate")) fromJsonValue(json["birthdate"], out.birthdate);
  if (json.contains("client")) fromJsonValue(json["client"], out.client);
  if (json.contains("inviteCode")) fromJsonValue(json["inviteCode"], out.invite_code);
  if (json.contains("acceptTerms")) fromJsonValue(json["acceptTerms"], out.accept_terms);
  if (json.contains("addAccount")) fromJsonValue(json["addAccount"], out.add_account);
}
inline bool operator==(const ::tokuly::identity::v1::SignUpRequest& a, const ::tokuly::identity::v1::SignUpRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::SignUpRequest& a, const ::tokuly::identity::v1::SignUpRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::StartDeviceLoginRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.client) obj["client"] = toJsonValue(*value.client);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::StartDeviceLoginRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("client")) fromJsonValue(json["client"], out.client);
}
inline bool operator==(const ::tokuly::identity::v1::StartDeviceLoginRequest& a, const ::tokuly::identity::v1::StartDeviceLoginRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::StartDeviceLoginRequest& a, const ::tokuly::identity::v1::StartDeviceLoginRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::StartDeviceLoginResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.device_code.empty()) obj["deviceCode"] = toJsonValue(value.device_code);
  if (!value.user_code.empty()) obj["userCode"] = toJsonValue(value.user_code);
  if (!value.verification_url.empty()) obj["verificationUrl"] = toJsonValue(value.verification_url);
  if (value.expires_in_seconds != 0) obj["expiresInSeconds"] = toJsonValue(value.expires_in_seconds);
  if (value.poll_interval_seconds != 0) obj["pollIntervalSeconds"] = toJsonValue(value.poll_interval_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::StartDeviceLoginResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("deviceCode")) fromJsonValue(json["deviceCode"], out.device_code);
  if (json.contains("userCode")) fromJsonValue(json["userCode"], out.user_code);
  if (json.contains("verificationUrl")) fromJsonValue(json["verificationUrl"], out.verification_url);
  if (json.contains("expiresInSeconds")) fromJsonValue(json["expiresInSeconds"], out.expires_in_seconds);
  if (json.contains("pollIntervalSeconds")) fromJsonValue(json["pollIntervalSeconds"], out.poll_interval_seconds);
}
inline bool operator==(const ::tokuly::identity::v1::StartDeviceLoginResponse& a, const ::tokuly::identity::v1::StartDeviceLoginResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::StartDeviceLoginResponse& a, const ::tokuly::identity::v1::StartDeviceLoginResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::Status& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.expires_at.seconds != 0 || value.expires_at.nanos != 0) obj["expiresAt"] = toJsonValue(value.expires_at);
  if (value.set_at.seconds != 0 || value.set_at.nanos != 0) obj["setAt"] = toJsonValue(value.set_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::Status& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("expiresAt")) fromJsonValue(json["expiresAt"], out.expires_at);
  if (json.contains("setAt")) fromJsonValue(json["setAt"], out.set_at);
}
inline bool operator==(const ::tokuly::identity::v1::Status& a, const ::tokuly::identity::v1::Status& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::Status& a, const ::tokuly::identity::v1::Status& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SuggestProfileTagsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.category) != 0) obj["category"] = toJsonValue(value.category);
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SuggestProfileTagsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
}
inline bool operator==(const ::tokuly::identity::v1::SuggestProfileTagsRequest& a, const ::tokuly::identity::v1::SuggestProfileTagsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::SuggestProfileTagsRequest& a, const ::tokuly::identity::v1::SuggestProfileTagsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SuggestProfileTagsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.suggestions.empty()) obj["suggestions"] = toJsonValue(value.suggestions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SuggestProfileTagsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("suggestions")) fromJsonValue(json["suggestions"], out.suggestions);
}
inline bool operator==(const ::tokuly::identity::v1::SuggestProfileTagsResponse& a, const ::tokuly::identity::v1::SuggestProfileTagsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::SuggestProfileTagsResponse& a, const ::tokuly::identity::v1::SuggestProfileTagsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::SwitchAccountRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.session_id.empty()) obj["sessionId"] = toJsonValue(value.session_id);
  if (!value.refresh_token.empty()) obj["refreshToken"] = toJsonValue(value.refresh_token);
  if (!value.totp_code.empty()) obj["totpCode"] = toJsonValue(value.totp_code);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::SwitchAccountRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sessionId")) fromJsonValue(json["sessionId"], out.session_id);
  if (json.contains("refreshToken")) fromJsonValue(json["refreshToken"], out.refresh_token);
  if (json.contains("totpCode")) fromJsonValue(json["totpCode"], out.totp_code);
}
inline bool operator==(const ::tokuly::identity::v1::SwitchAccountRequest& a, const ::tokuly::identity::v1::SwitchAccountRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::SwitchAccountRequest& a, const ::tokuly::identity::v1::SwitchAccountRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::TagSuggestion& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::TagSuggestion& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
}
inline bool operator==(const ::tokuly::identity::v1::TagSuggestion& a, const ::tokuly::identity::v1::TagSuggestion& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::TagSuggestion& a, const ::tokuly::identity::v1::TagSuggestion& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ThemeColors& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.light.empty()) obj["light"] = toJsonValue(value.light);
  if (!value.dark.empty()) obj["dark"] = toJsonValue(value.dark);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ThemeColors& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("light")) fromJsonValue(json["light"], out.light);
  if (json.contains("dark")) fromJsonValue(json["dark"], out.dark);
}
inline bool operator==(const ::tokuly::identity::v1::ThemeColors& a, const ::tokuly::identity::v1::ThemeColors& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ThemeColors& a, const ::tokuly::identity::v1::ThemeColors& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ThemeColors::LightEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (!value.value.empty()) obj["value"] = toJsonValue(value.value);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ThemeColors::LightEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("value")) fromJsonValue(json["value"], out.value);
}
inline bool operator==(const ::tokuly::identity::v1::ThemeColors::LightEntry& a, const ::tokuly::identity::v1::ThemeColors::LightEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ThemeColors::LightEntry& a, const ::tokuly::identity::v1::ThemeColors::LightEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::ThemeColors::DarkEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (!value.value.empty()) obj["value"] = toJsonValue(value.value);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::ThemeColors::DarkEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("value")) fromJsonValue(json["value"], out.value);
}
inline bool operator==(const ::tokuly::identity::v1::ThemeColors::DarkEntry& a, const ::tokuly::identity::v1::ThemeColors::DarkEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::ThemeColors::DarkEntry& a, const ::tokuly::identity::v1::ThemeColors::DarkEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::UpdateProfileExtrasRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.mbti) obj["mbti"] = toJsonValue(*value.mbti);
  if (value.blood_type) obj["bloodType"] = toJsonValue(*value.blood_type);
  if (value.pronouns) obj["pronouns"] = toJsonValue(*value.pronouns);
  if (value.long_bio) obj["longBio"] = toJsonValue(*value.long_bio);
  if (value.theme) obj["theme"] = toJsonValue(*value.theme);
  if (value.visibility) obj["visibility"] = toJsonValue(*value.visibility);
  if (value.oshi) obj["oshi"] = toJsonValue(*value.oshi);
  if (value.tags) obj["tags"] = toJsonValue(*value.tags);
  if (value.links) obj["links"] = toJsonValue(*value.links);
  if (value.qa_cards) obj["qaCards"] = toJsonValue(*value.qa_cards);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::UpdateProfileExtrasRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("mbti")) fromJsonValue(json["mbti"], out.mbti);
  if (json.contains("bloodType")) fromJsonValue(json["bloodType"], out.blood_type);
  if (json.contains("pronouns")) fromJsonValue(json["pronouns"], out.pronouns);
  if (json.contains("longBio")) fromJsonValue(json["longBio"], out.long_bio);
  if (json.contains("theme")) fromJsonValue(json["theme"], out.theme);
  if (json.contains("visibility")) fromJsonValue(json["visibility"], out.visibility);
  if (json.contains("oshi")) fromJsonValue(json["oshi"], out.oshi);
  if (json.contains("tags")) fromJsonValue(json["tags"], out.tags);
  if (json.contains("links")) fromJsonValue(json["links"], out.links);
  if (json.contains("qaCards")) fromJsonValue(json["qaCards"], out.qa_cards);
}
inline bool operator==(const ::tokuly::identity::v1::UpdateProfileExtrasRequest& a, const ::tokuly::identity::v1::UpdateProfileExtrasRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::UpdateProfileExtrasRequest& a, const ::tokuly::identity::v1::UpdateProfileExtrasRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::UpdateProfileExtrasResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.extras) obj["extras"] = toJsonValue(*value.extras);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::UpdateProfileExtrasResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("extras")) fromJsonValue(json["extras"], out.extras);
}
inline bool operator==(const ::tokuly::identity::v1::UpdateProfileExtrasResponse& a, const ::tokuly::identity::v1::UpdateProfileExtrasResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::UpdateProfileExtrasResponse& a, const ::tokuly::identity::v1::UpdateProfileExtrasResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::UpdateProfileRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.display_name) obj["displayName"] = toJsonValue(*value.display_name);
  if (value.handle) obj["handle"] = toJsonValue(*value.handle);
  if (value.bio) obj["bio"] = toJsonValue(*value.bio);
  if (value.avatar_asset_id) obj["avatarAssetId"] = toJsonValue(*value.avatar_asset_id);
  if (value.avatar_video_asset_id) obj["avatarVideoAssetId"] = toJsonValue(*value.avatar_video_asset_id);
  if (value.banner_asset_id) obj["bannerAssetId"] = toJsonValue(*value.banner_asset_id);
  if (value.locale) obj["locale"] = toJsonValue(*value.locale);
  if (value.time_zone) obj["timeZone"] = toJsonValue(*value.time_zone);
  if (value.school_name) obj["schoolName"] = toJsonValue(*value.school_name);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::UpdateProfileRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("displayName")) fromJsonValue(json["displayName"], out.display_name);
  if (json.contains("handle")) fromJsonValue(json["handle"], out.handle);
  if (json.contains("bio")) fromJsonValue(json["bio"], out.bio);
  if (json.contains("avatarAssetId")) fromJsonValue(json["avatarAssetId"], out.avatar_asset_id);
  if (json.contains("avatarVideoAssetId")) fromJsonValue(json["avatarVideoAssetId"], out.avatar_video_asset_id);
  if (json.contains("bannerAssetId")) fromJsonValue(json["bannerAssetId"], out.banner_asset_id);
  if (json.contains("locale")) fromJsonValue(json["locale"], out.locale);
  if (json.contains("timeZone")) fromJsonValue(json["timeZone"], out.time_zone);
  if (json.contains("schoolName")) fromJsonValue(json["schoolName"], out.school_name);
}
inline bool operator==(const ::tokuly::identity::v1::UpdateProfileRequest& a, const ::tokuly::identity::v1::UpdateProfileRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::UpdateProfileRequest& a, const ::tokuly::identity::v1::UpdateProfileRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::UpdateProfileResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.me) obj["me"] = toJsonValue(*value.me);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::UpdateProfileResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("me")) fromJsonValue(json["me"], out.me);
}
inline bool operator==(const ::tokuly::identity::v1::UpdateProfileResponse& a, const ::tokuly::identity::v1::UpdateProfileResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::UpdateProfileResponse& a, const ::tokuly::identity::v1::UpdateProfileResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::UpdateSettingsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.privacy) obj["privacy"] = toJsonValue(*value.privacy);
  if (value.appearance) obj["appearance"] = toJsonValue(*value.appearance);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::UpdateSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("privacy")) fromJsonValue(json["privacy"], out.privacy);
  if (json.contains("appearance")) fromJsonValue(json["appearance"], out.appearance);
}
inline bool operator==(const ::tokuly::identity::v1::UpdateSettingsRequest& a, const ::tokuly::identity::v1::UpdateSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::UpdateSettingsRequest& a, const ::tokuly::identity::v1::UpdateSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::UpdateSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::UpdateSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::identity::v1::UpdateSettingsResponse& a, const ::tokuly::identity::v1::UpdateSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::UpdateSettingsResponse& a, const ::tokuly::identity::v1::UpdateSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::UserSearchResult& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (static_cast<int32_t>(value.relationship) != 0) obj["relationship"] = toJsonValue(value.relationship);
  if (value.mutual_friend_count != 0) obj["mutualFriendCount"] = toJsonValue(value.mutual_friend_count);
  if (value.bot != 0) obj["bot"] = toJsonValue(value.bot);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::UserSearchResult& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("relationship")) fromJsonValue(json["relationship"], out.relationship);
  if (json.contains("mutualFriendCount")) fromJsonValue(json["mutualFriendCount"], out.mutual_friend_count);
  if (json.contains("bot")) fromJsonValue(json["bot"], out.bot);
}
inline bool operator==(const ::tokuly::identity::v1::UserSearchResult& a, const ::tokuly::identity::v1::UserSearchResult& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::UserSearchResult& a, const ::tokuly::identity::v1::UserSearchResult& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::VerifyEmailRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.token.empty()) obj["token"] = toJsonValue(value.token);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::VerifyEmailRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("token")) fromJsonValue(json["token"], out.token);
}
inline bool operator==(const ::tokuly::identity::v1::VerifyEmailRequest& a, const ::tokuly::identity::v1::VerifyEmailRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::VerifyEmailRequest& a, const ::tokuly::identity::v1::VerifyEmailRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::identity::v1::VerifyEmailResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.email_change_reverted != 0) obj["emailChangeReverted"] = toJsonValue(value.email_change_reverted);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::identity::v1::VerifyEmailResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("emailChangeReverted")) fromJsonValue(json["emailChangeReverted"], out.email_change_reverted);
}
inline bool operator==(const ::tokuly::identity::v1::VerifyEmailResponse& a, const ::tokuly::identity::v1::VerifyEmailResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::identity::v1::VerifyEmailResponse& a, const ::tokuly::identity::v1::VerifyEmailResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace identity
}  // namespace tokuly

