// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/notify/v1/notify.proto), generator cpp-generate/1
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
namespace notify {
namespace v1 {
struct ApnsToken;
struct CategoryChange;
struct CategoryPreference;
struct ClearNotificationsRequest;
struct ClearNotificationsResponse;
struct DeleteNotificationsRequest;
struct DeleteNotificationsResponse;
struct GetPreferencesRequest;
struct GetPreferencesResponse;
struct GetPushConfigRequest;
struct GetPushConfigResponse;
struct GetUnreadCountRequest;
struct GetUnreadCountResponse;
struct ListDevicesRequest;
struct ListDevicesResponse;
struct ListMutedUsersRequest;
struct ListMutedUsersResponse;
struct ListNotificationsRequest;
struct ListNotificationsResponse;
struct MarkReadRequest;
struct MarkReadResponse;
struct MuteUserRequest;
struct MuteUserResponse;
struct MutedUser;
struct Notification;
struct NotificationIds;
struct NotificationReceived;
struct NotificationsRead;
struct NotificationsRemoved;
struct NotifyEvent;
struct PausePushRequest;
struct PausePushResponse;
struct Preferences;
struct PushDevice;
struct PushPause;
struct QuietHours;
struct RegisterDeviceRequest;
struct RegisterDeviceResponse;
struct ResumePushRequest;
struct ResumePushResponse;
struct SendTestPushRequest;
struct SendTestPushResponse;
struct UnmuteUserRequest;
struct UnmuteUserResponse;
struct UnreadCount;
struct UnregisterDeviceRequest;
struct UnregisterDeviceResponse;
struct UpdatePreferencesRequest;
struct UpdatePreferencesResponse;
struct WebPushSubscription;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class PushChannelKind : int32_t {
  PUSH_CHANNEL_KIND_UNSPECIFIED = 0,
  PUSH_CHANNEL_KIND_WEB_PUSH = 1,
  PUSH_CHANNEL_KIND_FCM = 2,
  PUSH_CHANNEL_KIND_APNS = 3,
  PUSH_CHANNEL_KIND_APNS_VOIP = 4,
};

enum class PushPreview : int32_t {
  PUSH_PREVIEW_UNSPECIFIED = 0,
  PUSH_PREVIEW_FULL = 1,
  PUSH_PREVIEW_SENDER_ONLY = 2,
  PUSH_PREVIEW_HIDDEN = 3,
};

struct ApnsToken {
  std::string token{};
  bool sandbox{};
};

struct CategoryChange {
  std::string category{};
  std::optional<bool> inbox;
  std::optional<bool> push;
};

struct CategoryPreference {
  std::string category{};
  std::string label{};
  std::string description{};
  bool inbox{};
  bool push{};
  bool inbox_locked{};
};

struct ClearNotificationsRequest {
  std::string category{};
  bool read_only{};
};

struct ClearNotificationsResponse {
  int32_t deleted_count{};
  std::unique_ptr<::tokuly::notify::v1::UnreadCount> unread;
};

struct DeleteNotificationsRequest {
  std::vector<std::string> notification_ids;
};

struct DeleteNotificationsResponse {
  int32_t deleted_count{};
  std::unique_ptr<::tokuly::notify::v1::UnreadCount> unread;
};

struct GetPreferencesRequest {
};

struct GetPreferencesResponse {
  std::unique_ptr<::tokuly::notify::v1::Preferences> preferences;
};

struct GetPushConfigRequest {
};

struct GetPushConfigResponse {
  std::string vapid_public_key{};
  std::vector<::tokuly::notify::v1::PushChannelKind> channels;
};

struct GetUnreadCountRequest {
};

struct GetUnreadCountResponse {
  std::unique_ptr<::tokuly::notify::v1::UnreadCount> unread;
};

struct ListDevicesRequest {
};

struct ListDevicesResponse {
  std::vector<std::unique_ptr<::tokuly::notify::v1::PushDevice>> devices;
};

struct ListMutedUsersRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListMutedUsersResponse {
  std::vector<std::unique_ptr<::tokuly::notify::v1::MutedUser>> users;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListNotificationsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
  std::string category{};
  bool unread_only{};
};

struct ListNotificationsResponse {
  std::vector<std::unique_ptr<::tokuly::notify::v1::Notification>> notifications;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  std::unique_ptr<::tokuly::notify::v1::UnreadCount> unread;
};

struct MarkReadRequest {
  std::string category{};
  struct Oneof_target_ids { std::unique_ptr<::tokuly::notify::v1::NotificationIds> value; };
  struct Oneof_target_up_to_id { std::string value; };
  struct Oneof_target_all { bool value; };
  enum class TargetCase { kNone = 0, kIds, kUpToId, kAll };
  std::variant<std::monostate, Oneof_target_ids, Oneof_target_up_to_id, Oneof_target_all> target;
  TargetCase target_case() const {
    if (std::holds_alternative<Oneof_target_ids>(target)) return TargetCase::kIds;
    if (std::holds_alternative<Oneof_target_up_to_id>(target)) return TargetCase::kUpToId;
    if (std::holds_alternative<Oneof_target_all>(target)) return TargetCase::kAll;
    return TargetCase::kNone;
  }
};

struct MarkReadResponse {
  int32_t marked_count{};
  std::unique_ptr<::tokuly::notify::v1::UnreadCount> unread;
};

struct MuteUserRequest {
  std::string user_id{};
};

struct MuteUserResponse {
};

struct MutedUser {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  ::tokuly::Timestamp muted_at{};
};

struct Notification {
  std::string id{};
  std::string kind{};
  std::string category{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> actor;
  std::string title{};
  std::string body{};
  std::string image_url{};
  std::string path{};
  std::unique_ptr<::tokuly::common::v1::SubjectRef> subject;
  std::string collapse_key{};
  int32_t group_count{};
  bool read{};
  ::tokuly::Timestamp read_at{};
  ::tokuly::Timestamp occurred_at{};
  std::string data_json{};
  bool urgent{};
  bool actor_unnamed{};
};

struct NotificationIds {
  std::vector<std::string> ids;
};

struct NotificationReceived {
  std::unique_ptr<::tokuly::notify::v1::Notification> notification;
  std::unique_ptr<::tokuly::notify::v1::UnreadCount> unread;
};

struct NotificationsRead {
  std::vector<std::string> notification_ids;
  bool bulk{};
  std::unique_ptr<::tokuly::notify::v1::UnreadCount> unread;
};

struct NotificationsRemoved {
  std::vector<std::string> notification_ids;
  bool bulk{};
  std::unique_ptr<::tokuly::notify::v1::UnreadCount> unread;
};

struct NotifyEvent {
  struct Oneof_event_received { std::unique_ptr<::tokuly::notify::v1::NotificationReceived> value; };
  struct Oneof_event_read { std::unique_ptr<::tokuly::notify::v1::NotificationsRead> value; };
  struct Oneof_event_removed { std::unique_ptr<::tokuly::notify::v1::NotificationsRemoved> value; };
  enum class EventCase { kNone = 0, kReceived, kRead, kRemoved };
  std::variant<std::monostate, Oneof_event_received, Oneof_event_read, Oneof_event_removed> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_received>(event)) return EventCase::kReceived;
    if (std::holds_alternative<Oneof_event_read>(event)) return EventCase::kRead;
    if (std::holds_alternative<Oneof_event_removed>(event)) return EventCase::kRemoved;
    return EventCase::kNone;
  }
};

struct PausePushRequest {
  int32_t duration_seconds{};
};

struct PausePushResponse {
  std::unique_ptr<::tokuly::notify::v1::Preferences> preferences;
};

struct Preferences {
  std::vector<std::unique_ptr<::tokuly::notify::v1::CategoryPreference>> categories;
  std::unique_ptr<::tokuly::notify::v1::QuietHours> quiet_hours;
  std::unique_ptr<::tokuly::notify::v1::PushPause> push_pause;
  std::string time_zone{};
  bool quiet_now{};
  ::tokuly::notify::v1::PushPreview push_preview{};
};

struct PushDevice {
  std::string id{};
  ::tokuly::notify::v1::PushChannelKind channel{};
  ::tokuly::common::v1::Platform platform{};
  std::string locale{};
  std::string device_name{};
  bool current{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp last_delivered_at{};
};

struct PushPause {
  bool paused{};
  ::tokuly::Timestamp until{};
};

struct QuietHours {
  bool enabled{};
  int32_t start_minute{};
  int32_t end_minute{};
};

struct RegisterDeviceRequest {
  ::tokuly::common::v1::Platform platform{};
  std::string locale{};
  std::string device_name{};
  struct Oneof_token_web_push { std::unique_ptr<::tokuly::notify::v1::WebPushSubscription> value; };
  struct Oneof_token_fcm_token { std::string value; };
  struct Oneof_token_apns { std::unique_ptr<::tokuly::notify::v1::ApnsToken> value; };
  struct Oneof_token_apns_voip { std::unique_ptr<::tokuly::notify::v1::ApnsToken> value; };
  enum class TokenCase { kNone = 0, kWebPush, kFcmToken, kApns, kApnsVoip };
  std::variant<std::monostate, Oneof_token_web_push, Oneof_token_fcm_token, Oneof_token_apns, Oneof_token_apns_voip> token;
  TokenCase token_case() const {
    if (std::holds_alternative<Oneof_token_web_push>(token)) return TokenCase::kWebPush;
    if (std::holds_alternative<Oneof_token_fcm_token>(token)) return TokenCase::kFcmToken;
    if (std::holds_alternative<Oneof_token_apns>(token)) return TokenCase::kApns;
    if (std::holds_alternative<Oneof_token_apns_voip>(token)) return TokenCase::kApnsVoip;
    return TokenCase::kNone;
  }
};

struct RegisterDeviceResponse {
  std::unique_ptr<::tokuly::notify::v1::PushDevice> device;
};

struct ResumePushRequest {
};

struct ResumePushResponse {
  std::unique_ptr<::tokuly::notify::v1::Preferences> preferences;
};

struct SendTestPushRequest {
};

struct SendTestPushResponse {
  int32_t device_count{};
};

struct UnmuteUserRequest {
  std::string user_id{};
};

struct UnmuteUserResponse {
};

struct UnreadCount {
struct ByCategoryEntry {
  std::string key{};
  int32_t value{};
};

  int32_t total{};
  std::map<std::string, int32_t> by_category;
};

struct UnregisterDeviceRequest {
  std::string device_id{};
};

struct UnregisterDeviceResponse {
};

struct UpdatePreferencesRequest {
  std::vector<std::unique_ptr<::tokuly::notify::v1::CategoryChange>> categories;
  std::unique_ptr<::tokuly::notify::v1::QuietHours> quiet_hours;
  ::tokuly::notify::v1::PushPreview push_preview{};
};

struct UpdatePreferencesResponse {
  std::unique_ptr<::tokuly::notify::v1::Preferences> preferences;
};

struct WebPushSubscription {
  std::string endpoint{};
  std::string p256dh{};
  std::string auth{};
};

inline ::tokuly::Json toJsonValue(::tokuly::notify::v1::PushChannelKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::PushChannelKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::notify::v1::PushPreview value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::PushPreview& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ApnsToken& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ApnsToken& out);
inline bool operator==(const ::tokuly::notify::v1::ApnsToken& a, const ::tokuly::notify::v1::ApnsToken& b);
inline bool operator!=(const ::tokuly::notify::v1::ApnsToken& a, const ::tokuly::notify::v1::ApnsToken& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::CategoryChange& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::CategoryChange& out);
inline bool operator==(const ::tokuly::notify::v1::CategoryChange& a, const ::tokuly::notify::v1::CategoryChange& b);
inline bool operator!=(const ::tokuly::notify::v1::CategoryChange& a, const ::tokuly::notify::v1::CategoryChange& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::CategoryPreference& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::CategoryPreference& out);
inline bool operator==(const ::tokuly::notify::v1::CategoryPreference& a, const ::tokuly::notify::v1::CategoryPreference& b);
inline bool operator!=(const ::tokuly::notify::v1::CategoryPreference& a, const ::tokuly::notify::v1::CategoryPreference& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ClearNotificationsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ClearNotificationsRequest& out);
inline bool operator==(const ::tokuly::notify::v1::ClearNotificationsRequest& a, const ::tokuly::notify::v1::ClearNotificationsRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::ClearNotificationsRequest& a, const ::tokuly::notify::v1::ClearNotificationsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ClearNotificationsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ClearNotificationsResponse& out);
inline bool operator==(const ::tokuly::notify::v1::ClearNotificationsResponse& a, const ::tokuly::notify::v1::ClearNotificationsResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::ClearNotificationsResponse& a, const ::tokuly::notify::v1::ClearNotificationsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::DeleteNotificationsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::DeleteNotificationsRequest& out);
inline bool operator==(const ::tokuly::notify::v1::DeleteNotificationsRequest& a, const ::tokuly::notify::v1::DeleteNotificationsRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::DeleteNotificationsRequest& a, const ::tokuly::notify::v1::DeleteNotificationsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::DeleteNotificationsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::DeleteNotificationsResponse& out);
inline bool operator==(const ::tokuly::notify::v1::DeleteNotificationsResponse& a, const ::tokuly::notify::v1::DeleteNotificationsResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::DeleteNotificationsResponse& a, const ::tokuly::notify::v1::DeleteNotificationsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::GetPreferencesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::GetPreferencesRequest& out);
inline bool operator==(const ::tokuly::notify::v1::GetPreferencesRequest& a, const ::tokuly::notify::v1::GetPreferencesRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::GetPreferencesRequest& a, const ::tokuly::notify::v1::GetPreferencesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::GetPreferencesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::GetPreferencesResponse& out);
inline bool operator==(const ::tokuly::notify::v1::GetPreferencesResponse& a, const ::tokuly::notify::v1::GetPreferencesResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::GetPreferencesResponse& a, const ::tokuly::notify::v1::GetPreferencesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::GetPushConfigRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::GetPushConfigRequest& out);
inline bool operator==(const ::tokuly::notify::v1::GetPushConfigRequest& a, const ::tokuly::notify::v1::GetPushConfigRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::GetPushConfigRequest& a, const ::tokuly::notify::v1::GetPushConfigRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::GetPushConfigResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::GetPushConfigResponse& out);
inline bool operator==(const ::tokuly::notify::v1::GetPushConfigResponse& a, const ::tokuly::notify::v1::GetPushConfigResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::GetPushConfigResponse& a, const ::tokuly::notify::v1::GetPushConfigResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::GetUnreadCountRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::GetUnreadCountRequest& out);
inline bool operator==(const ::tokuly::notify::v1::GetUnreadCountRequest& a, const ::tokuly::notify::v1::GetUnreadCountRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::GetUnreadCountRequest& a, const ::tokuly::notify::v1::GetUnreadCountRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::GetUnreadCountResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::GetUnreadCountResponse& out);
inline bool operator==(const ::tokuly::notify::v1::GetUnreadCountResponse& a, const ::tokuly::notify::v1::GetUnreadCountResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::GetUnreadCountResponse& a, const ::tokuly::notify::v1::GetUnreadCountResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ListDevicesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ListDevicesRequest& out);
inline bool operator==(const ::tokuly::notify::v1::ListDevicesRequest& a, const ::tokuly::notify::v1::ListDevicesRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::ListDevicesRequest& a, const ::tokuly::notify::v1::ListDevicesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ListDevicesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ListDevicesResponse& out);
inline bool operator==(const ::tokuly::notify::v1::ListDevicesResponse& a, const ::tokuly::notify::v1::ListDevicesResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::ListDevicesResponse& a, const ::tokuly::notify::v1::ListDevicesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ListMutedUsersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ListMutedUsersRequest& out);
inline bool operator==(const ::tokuly::notify::v1::ListMutedUsersRequest& a, const ::tokuly::notify::v1::ListMutedUsersRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::ListMutedUsersRequest& a, const ::tokuly::notify::v1::ListMutedUsersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ListMutedUsersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ListMutedUsersResponse& out);
inline bool operator==(const ::tokuly::notify::v1::ListMutedUsersResponse& a, const ::tokuly::notify::v1::ListMutedUsersResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::ListMutedUsersResponse& a, const ::tokuly::notify::v1::ListMutedUsersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ListNotificationsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ListNotificationsRequest& out);
inline bool operator==(const ::tokuly::notify::v1::ListNotificationsRequest& a, const ::tokuly::notify::v1::ListNotificationsRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::ListNotificationsRequest& a, const ::tokuly::notify::v1::ListNotificationsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ListNotificationsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ListNotificationsResponse& out);
inline bool operator==(const ::tokuly::notify::v1::ListNotificationsResponse& a, const ::tokuly::notify::v1::ListNotificationsResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::ListNotificationsResponse& a, const ::tokuly::notify::v1::ListNotificationsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::MarkReadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::MarkReadRequest& out);
inline bool operator==(const ::tokuly::notify::v1::MarkReadRequest& a, const ::tokuly::notify::v1::MarkReadRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::MarkReadRequest& a, const ::tokuly::notify::v1::MarkReadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::MarkReadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::MarkReadResponse& out);
inline bool operator==(const ::tokuly::notify::v1::MarkReadResponse& a, const ::tokuly::notify::v1::MarkReadResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::MarkReadResponse& a, const ::tokuly::notify::v1::MarkReadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::MuteUserRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::MuteUserRequest& out);
inline bool operator==(const ::tokuly::notify::v1::MuteUserRequest& a, const ::tokuly::notify::v1::MuteUserRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::MuteUserRequest& a, const ::tokuly::notify::v1::MuteUserRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::MuteUserResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::MuteUserResponse& out);
inline bool operator==(const ::tokuly::notify::v1::MuteUserResponse& a, const ::tokuly::notify::v1::MuteUserResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::MuteUserResponse& a, const ::tokuly::notify::v1::MuteUserResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::MutedUser& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::MutedUser& out);
inline bool operator==(const ::tokuly::notify::v1::MutedUser& a, const ::tokuly::notify::v1::MutedUser& b);
inline bool operator!=(const ::tokuly::notify::v1::MutedUser& a, const ::tokuly::notify::v1::MutedUser& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::Notification& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::Notification& out);
inline bool operator==(const ::tokuly::notify::v1::Notification& a, const ::tokuly::notify::v1::Notification& b);
inline bool operator!=(const ::tokuly::notify::v1::Notification& a, const ::tokuly::notify::v1::Notification& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::NotificationIds& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::NotificationIds& out);
inline bool operator==(const ::tokuly::notify::v1::NotificationIds& a, const ::tokuly::notify::v1::NotificationIds& b);
inline bool operator!=(const ::tokuly::notify::v1::NotificationIds& a, const ::tokuly::notify::v1::NotificationIds& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::NotificationReceived& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::NotificationReceived& out);
inline bool operator==(const ::tokuly::notify::v1::NotificationReceived& a, const ::tokuly::notify::v1::NotificationReceived& b);
inline bool operator!=(const ::tokuly::notify::v1::NotificationReceived& a, const ::tokuly::notify::v1::NotificationReceived& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::NotificationsRead& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::NotificationsRead& out);
inline bool operator==(const ::tokuly::notify::v1::NotificationsRead& a, const ::tokuly::notify::v1::NotificationsRead& b);
inline bool operator!=(const ::tokuly::notify::v1::NotificationsRead& a, const ::tokuly::notify::v1::NotificationsRead& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::NotificationsRemoved& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::NotificationsRemoved& out);
inline bool operator==(const ::tokuly::notify::v1::NotificationsRemoved& a, const ::tokuly::notify::v1::NotificationsRemoved& b);
inline bool operator!=(const ::tokuly::notify::v1::NotificationsRemoved& a, const ::tokuly::notify::v1::NotificationsRemoved& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::NotifyEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::NotifyEvent& out);
inline bool operator==(const ::tokuly::notify::v1::NotifyEvent& a, const ::tokuly::notify::v1::NotifyEvent& b);
inline bool operator!=(const ::tokuly::notify::v1::NotifyEvent& a, const ::tokuly::notify::v1::NotifyEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::PausePushRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::PausePushRequest& out);
inline bool operator==(const ::tokuly::notify::v1::PausePushRequest& a, const ::tokuly::notify::v1::PausePushRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::PausePushRequest& a, const ::tokuly::notify::v1::PausePushRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::PausePushResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::PausePushResponse& out);
inline bool operator==(const ::tokuly::notify::v1::PausePushResponse& a, const ::tokuly::notify::v1::PausePushResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::PausePushResponse& a, const ::tokuly::notify::v1::PausePushResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::Preferences& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::Preferences& out);
inline bool operator==(const ::tokuly::notify::v1::Preferences& a, const ::tokuly::notify::v1::Preferences& b);
inline bool operator!=(const ::tokuly::notify::v1::Preferences& a, const ::tokuly::notify::v1::Preferences& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::PushDevice& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::PushDevice& out);
inline bool operator==(const ::tokuly::notify::v1::PushDevice& a, const ::tokuly::notify::v1::PushDevice& b);
inline bool operator!=(const ::tokuly::notify::v1::PushDevice& a, const ::tokuly::notify::v1::PushDevice& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::PushPause& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::PushPause& out);
inline bool operator==(const ::tokuly::notify::v1::PushPause& a, const ::tokuly::notify::v1::PushPause& b);
inline bool operator!=(const ::tokuly::notify::v1::PushPause& a, const ::tokuly::notify::v1::PushPause& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::QuietHours& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::QuietHours& out);
inline bool operator==(const ::tokuly::notify::v1::QuietHours& a, const ::tokuly::notify::v1::QuietHours& b);
inline bool operator!=(const ::tokuly::notify::v1::QuietHours& a, const ::tokuly::notify::v1::QuietHours& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::RegisterDeviceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::RegisterDeviceRequest& out);
inline bool operator==(const ::tokuly::notify::v1::RegisterDeviceRequest& a, const ::tokuly::notify::v1::RegisterDeviceRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::RegisterDeviceRequest& a, const ::tokuly::notify::v1::RegisterDeviceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::RegisterDeviceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::RegisterDeviceResponse& out);
inline bool operator==(const ::tokuly::notify::v1::RegisterDeviceResponse& a, const ::tokuly::notify::v1::RegisterDeviceResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::RegisterDeviceResponse& a, const ::tokuly::notify::v1::RegisterDeviceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ResumePushRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ResumePushRequest& out);
inline bool operator==(const ::tokuly::notify::v1::ResumePushRequest& a, const ::tokuly::notify::v1::ResumePushRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::ResumePushRequest& a, const ::tokuly::notify::v1::ResumePushRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ResumePushResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ResumePushResponse& out);
inline bool operator==(const ::tokuly::notify::v1::ResumePushResponse& a, const ::tokuly::notify::v1::ResumePushResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::ResumePushResponse& a, const ::tokuly::notify::v1::ResumePushResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::SendTestPushRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::SendTestPushRequest& out);
inline bool operator==(const ::tokuly::notify::v1::SendTestPushRequest& a, const ::tokuly::notify::v1::SendTestPushRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::SendTestPushRequest& a, const ::tokuly::notify::v1::SendTestPushRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::SendTestPushResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::SendTestPushResponse& out);
inline bool operator==(const ::tokuly::notify::v1::SendTestPushResponse& a, const ::tokuly::notify::v1::SendTestPushResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::SendTestPushResponse& a, const ::tokuly::notify::v1::SendTestPushResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UnmuteUserRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UnmuteUserRequest& out);
inline bool operator==(const ::tokuly::notify::v1::UnmuteUserRequest& a, const ::tokuly::notify::v1::UnmuteUserRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::UnmuteUserRequest& a, const ::tokuly::notify::v1::UnmuteUserRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UnmuteUserResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UnmuteUserResponse& out);
inline bool operator==(const ::tokuly::notify::v1::UnmuteUserResponse& a, const ::tokuly::notify::v1::UnmuteUserResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::UnmuteUserResponse& a, const ::tokuly::notify::v1::UnmuteUserResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UnreadCount& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UnreadCount& out);
inline bool operator==(const ::tokuly::notify::v1::UnreadCount& a, const ::tokuly::notify::v1::UnreadCount& b);
inline bool operator!=(const ::tokuly::notify::v1::UnreadCount& a, const ::tokuly::notify::v1::UnreadCount& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UnreadCount::ByCategoryEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UnreadCount::ByCategoryEntry& out);
inline bool operator==(const ::tokuly::notify::v1::UnreadCount::ByCategoryEntry& a, const ::tokuly::notify::v1::UnreadCount::ByCategoryEntry& b);
inline bool operator!=(const ::tokuly::notify::v1::UnreadCount::ByCategoryEntry& a, const ::tokuly::notify::v1::UnreadCount::ByCategoryEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UnregisterDeviceRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UnregisterDeviceRequest& out);
inline bool operator==(const ::tokuly::notify::v1::UnregisterDeviceRequest& a, const ::tokuly::notify::v1::UnregisterDeviceRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::UnregisterDeviceRequest& a, const ::tokuly::notify::v1::UnregisterDeviceRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UnregisterDeviceResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UnregisterDeviceResponse& out);
inline bool operator==(const ::tokuly::notify::v1::UnregisterDeviceResponse& a, const ::tokuly::notify::v1::UnregisterDeviceResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::UnregisterDeviceResponse& a, const ::tokuly::notify::v1::UnregisterDeviceResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UpdatePreferencesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UpdatePreferencesRequest& out);
inline bool operator==(const ::tokuly::notify::v1::UpdatePreferencesRequest& a, const ::tokuly::notify::v1::UpdatePreferencesRequest& b);
inline bool operator!=(const ::tokuly::notify::v1::UpdatePreferencesRequest& a, const ::tokuly::notify::v1::UpdatePreferencesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UpdatePreferencesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UpdatePreferencesResponse& out);
inline bool operator==(const ::tokuly::notify::v1::UpdatePreferencesResponse& a, const ::tokuly::notify::v1::UpdatePreferencesResponse& b);
inline bool operator!=(const ::tokuly::notify::v1::UpdatePreferencesResponse& a, const ::tokuly::notify::v1::UpdatePreferencesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::WebPushSubscription& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::WebPushSubscription& out);
inline bool operator==(const ::tokuly::notify::v1::WebPushSubscription& a, const ::tokuly::notify::v1::WebPushSubscription& b);
inline bool operator!=(const ::tokuly::notify::v1::WebPushSubscription& a, const ::tokuly::notify::v1::WebPushSubscription& b);

inline ::tokuly::Json toJsonValue(::tokuly::notify::v1::PushChannelKind value) {
  switch (value) {
    case ::tokuly::notify::v1::PushChannelKind::PUSH_CHANNEL_KIND_UNSPECIFIED: return ::tokuly::Json("PUSH_CHANNEL_KIND_UNSPECIFIED");
    case ::tokuly::notify::v1::PushChannelKind::PUSH_CHANNEL_KIND_WEB_PUSH: return ::tokuly::Json("PUSH_CHANNEL_KIND_WEB_PUSH");
    case ::tokuly::notify::v1::PushChannelKind::PUSH_CHANNEL_KIND_FCM: return ::tokuly::Json("PUSH_CHANNEL_KIND_FCM");
    case ::tokuly::notify::v1::PushChannelKind::PUSH_CHANNEL_KIND_APNS: return ::tokuly::Json("PUSH_CHANNEL_KIND_APNS");
    case ::tokuly::notify::v1::PushChannelKind::PUSH_CHANNEL_KIND_APNS_VOIP: return ::tokuly::Json("PUSH_CHANNEL_KIND_APNS_VOIP");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::PushChannelKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PUSH_CHANNEL_KIND_UNSPECIFIED") { out = ::tokuly::notify::v1::PushChannelKind::PUSH_CHANNEL_KIND_UNSPECIFIED; return; }
    if (name == "PUSH_CHANNEL_KIND_WEB_PUSH") { out = ::tokuly::notify::v1::PushChannelKind::PUSH_CHANNEL_KIND_WEB_PUSH; return; }
    if (name == "PUSH_CHANNEL_KIND_FCM") { out = ::tokuly::notify::v1::PushChannelKind::PUSH_CHANNEL_KIND_FCM; return; }
    if (name == "PUSH_CHANNEL_KIND_APNS") { out = ::tokuly::notify::v1::PushChannelKind::PUSH_CHANNEL_KIND_APNS; return; }
    if (name == "PUSH_CHANNEL_KIND_APNS_VOIP") { out = ::tokuly::notify::v1::PushChannelKind::PUSH_CHANNEL_KIND_APNS_VOIP; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::notify::v1::PushChannelKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::notify::v1::PushPreview value) {
  switch (value) {
    case ::tokuly::notify::v1::PushPreview::PUSH_PREVIEW_UNSPECIFIED: return ::tokuly::Json("PUSH_PREVIEW_UNSPECIFIED");
    case ::tokuly::notify::v1::PushPreview::PUSH_PREVIEW_FULL: return ::tokuly::Json("PUSH_PREVIEW_FULL");
    case ::tokuly::notify::v1::PushPreview::PUSH_PREVIEW_SENDER_ONLY: return ::tokuly::Json("PUSH_PREVIEW_SENDER_ONLY");
    case ::tokuly::notify::v1::PushPreview::PUSH_PREVIEW_HIDDEN: return ::tokuly::Json("PUSH_PREVIEW_HIDDEN");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::PushPreview& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "PUSH_PREVIEW_UNSPECIFIED") { out = ::tokuly::notify::v1::PushPreview::PUSH_PREVIEW_UNSPECIFIED; return; }
    if (name == "PUSH_PREVIEW_FULL") { out = ::tokuly::notify::v1::PushPreview::PUSH_PREVIEW_FULL; return; }
    if (name == "PUSH_PREVIEW_SENDER_ONLY") { out = ::tokuly::notify::v1::PushPreview::PUSH_PREVIEW_SENDER_ONLY; return; }
    if (name == "PUSH_PREVIEW_HIDDEN") { out = ::tokuly::notify::v1::PushPreview::PUSH_PREVIEW_HIDDEN; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::notify::v1::PushPreview>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ApnsToken& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.token.empty()) obj["token"] = toJsonValue(value.token);
  if (value.sandbox != 0) obj["sandbox"] = toJsonValue(value.sandbox);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ApnsToken& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("token")) fromJsonValue(json["token"], out.token);
  if (json.contains("sandbox")) fromJsonValue(json["sandbox"], out.sandbox);
}
inline bool operator==(const ::tokuly::notify::v1::ApnsToken& a, const ::tokuly::notify::v1::ApnsToken& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::ApnsToken& a, const ::tokuly::notify::v1::ApnsToken& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::CategoryChange& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.category.empty()) obj["category"] = toJsonValue(value.category);
  if (value.inbox) obj["inbox"] = toJsonValue(*value.inbox);
  if (value.push) obj["push"] = toJsonValue(*value.push);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::CategoryChange& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("inbox")) fromJsonValue(json["inbox"], out.inbox);
  if (json.contains("push")) fromJsonValue(json["push"], out.push);
}
inline bool operator==(const ::tokuly::notify::v1::CategoryChange& a, const ::tokuly::notify::v1::CategoryChange& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::CategoryChange& a, const ::tokuly::notify::v1::CategoryChange& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::CategoryPreference& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.category.empty()) obj["category"] = toJsonValue(value.category);
  if (!value.label.empty()) obj["label"] = toJsonValue(value.label);
  if (!value.description.empty()) obj["description"] = toJsonValue(value.description);
  if (value.inbox != 0) obj["inbox"] = toJsonValue(value.inbox);
  if (value.push != 0) obj["push"] = toJsonValue(value.push);
  if (value.inbox_locked != 0) obj["inboxLocked"] = toJsonValue(value.inbox_locked);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::CategoryPreference& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("label")) fromJsonValue(json["label"], out.label);
  if (json.contains("description")) fromJsonValue(json["description"], out.description);
  if (json.contains("inbox")) fromJsonValue(json["inbox"], out.inbox);
  if (json.contains("push")) fromJsonValue(json["push"], out.push);
  if (json.contains("inboxLocked")) fromJsonValue(json["inboxLocked"], out.inbox_locked);
}
inline bool operator==(const ::tokuly::notify::v1::CategoryPreference& a, const ::tokuly::notify::v1::CategoryPreference& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::CategoryPreference& a, const ::tokuly::notify::v1::CategoryPreference& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ClearNotificationsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.category.empty()) obj["category"] = toJsonValue(value.category);
  if (value.read_only != 0) obj["readOnly"] = toJsonValue(value.read_only);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ClearNotificationsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("readOnly")) fromJsonValue(json["readOnly"], out.read_only);
}
inline bool operator==(const ::tokuly::notify::v1::ClearNotificationsRequest& a, const ::tokuly::notify::v1::ClearNotificationsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::ClearNotificationsRequest& a, const ::tokuly::notify::v1::ClearNotificationsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ClearNotificationsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.deleted_count != 0) obj["deletedCount"] = toJsonValue(value.deleted_count);
  if (value.unread) obj["unread"] = toJsonValue(*value.unread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ClearNotificationsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("deletedCount")) fromJsonValue(json["deletedCount"], out.deleted_count);
  if (json.contains("unread")) fromJsonValue(json["unread"], out.unread);
}
inline bool operator==(const ::tokuly::notify::v1::ClearNotificationsResponse& a, const ::tokuly::notify::v1::ClearNotificationsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::ClearNotificationsResponse& a, const ::tokuly::notify::v1::ClearNotificationsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::DeleteNotificationsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.notification_ids.empty()) obj["notificationIds"] = toJsonValue(value.notification_ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::DeleteNotificationsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("notificationIds")) fromJsonValue(json["notificationIds"], out.notification_ids);
}
inline bool operator==(const ::tokuly::notify::v1::DeleteNotificationsRequest& a, const ::tokuly::notify::v1::DeleteNotificationsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::DeleteNotificationsRequest& a, const ::tokuly::notify::v1::DeleteNotificationsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::DeleteNotificationsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.deleted_count != 0) obj["deletedCount"] = toJsonValue(value.deleted_count);
  if (value.unread) obj["unread"] = toJsonValue(*value.unread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::DeleteNotificationsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("deletedCount")) fromJsonValue(json["deletedCount"], out.deleted_count);
  if (json.contains("unread")) fromJsonValue(json["unread"], out.unread);
}
inline bool operator==(const ::tokuly::notify::v1::DeleteNotificationsResponse& a, const ::tokuly::notify::v1::DeleteNotificationsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::DeleteNotificationsResponse& a, const ::tokuly::notify::v1::DeleteNotificationsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::GetPreferencesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::GetPreferencesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notify::v1::GetPreferencesRequest& a, const ::tokuly::notify::v1::GetPreferencesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::GetPreferencesRequest& a, const ::tokuly::notify::v1::GetPreferencesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::GetPreferencesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.preferences) obj["preferences"] = toJsonValue(*value.preferences);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::GetPreferencesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("preferences")) fromJsonValue(json["preferences"], out.preferences);
}
inline bool operator==(const ::tokuly::notify::v1::GetPreferencesResponse& a, const ::tokuly::notify::v1::GetPreferencesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::GetPreferencesResponse& a, const ::tokuly::notify::v1::GetPreferencesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::GetPushConfigRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::GetPushConfigRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notify::v1::GetPushConfigRequest& a, const ::tokuly::notify::v1::GetPushConfigRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::GetPushConfigRequest& a, const ::tokuly::notify::v1::GetPushConfigRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::GetPushConfigResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.vapid_public_key.empty()) obj["vapidPublicKey"] = toJsonValue(value.vapid_public_key);
  if (!value.channels.empty()) obj["channels"] = toJsonValue(value.channels);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::GetPushConfigResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("vapidPublicKey")) fromJsonValue(json["vapidPublicKey"], out.vapid_public_key);
  if (json.contains("channels")) fromJsonValue(json["channels"], out.channels);
}
inline bool operator==(const ::tokuly::notify::v1::GetPushConfigResponse& a, const ::tokuly::notify::v1::GetPushConfigResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::GetPushConfigResponse& a, const ::tokuly::notify::v1::GetPushConfigResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::GetUnreadCountRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::GetUnreadCountRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notify::v1::GetUnreadCountRequest& a, const ::tokuly::notify::v1::GetUnreadCountRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::GetUnreadCountRequest& a, const ::tokuly::notify::v1::GetUnreadCountRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::GetUnreadCountResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.unread) obj["unread"] = toJsonValue(*value.unread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::GetUnreadCountResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("unread")) fromJsonValue(json["unread"], out.unread);
}
inline bool operator==(const ::tokuly::notify::v1::GetUnreadCountResponse& a, const ::tokuly::notify::v1::GetUnreadCountResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::GetUnreadCountResponse& a, const ::tokuly::notify::v1::GetUnreadCountResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ListDevicesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ListDevicesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notify::v1::ListDevicesRequest& a, const ::tokuly::notify::v1::ListDevicesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::ListDevicesRequest& a, const ::tokuly::notify::v1::ListDevicesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ListDevicesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.devices.empty()) obj["devices"] = toJsonValue(value.devices);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ListDevicesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("devices")) fromJsonValue(json["devices"], out.devices);
}
inline bool operator==(const ::tokuly::notify::v1::ListDevicesResponse& a, const ::tokuly::notify::v1::ListDevicesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::ListDevicesResponse& a, const ::tokuly::notify::v1::ListDevicesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ListMutedUsersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ListMutedUsersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notify::v1::ListMutedUsersRequest& a, const ::tokuly::notify::v1::ListMutedUsersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::ListMutedUsersRequest& a, const ::tokuly::notify::v1::ListMutedUsersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ListMutedUsersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.users.empty()) obj["users"] = toJsonValue(value.users);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ListMutedUsersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("users")) fromJsonValue(json["users"], out.users);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::notify::v1::ListMutedUsersResponse& a, const ::tokuly::notify::v1::ListMutedUsersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::ListMutedUsersResponse& a, const ::tokuly::notify::v1::ListMutedUsersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ListNotificationsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (!value.category.empty()) obj["category"] = toJsonValue(value.category);
  if (value.unread_only != 0) obj["unreadOnly"] = toJsonValue(value.unread_only);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ListNotificationsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("unreadOnly")) fromJsonValue(json["unreadOnly"], out.unread_only);
}
inline bool operator==(const ::tokuly::notify::v1::ListNotificationsRequest& a, const ::tokuly::notify::v1::ListNotificationsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::ListNotificationsRequest& a, const ::tokuly::notify::v1::ListNotificationsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ListNotificationsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.notifications.empty()) obj["notifications"] = toJsonValue(value.notifications);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.unread) obj["unread"] = toJsonValue(*value.unread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ListNotificationsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("notifications")) fromJsonValue(json["notifications"], out.notifications);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("unread")) fromJsonValue(json["unread"], out.unread);
}
inline bool operator==(const ::tokuly::notify::v1::ListNotificationsResponse& a, const ::tokuly::notify::v1::ListNotificationsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::ListNotificationsResponse& a, const ::tokuly::notify::v1::ListNotificationsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::MarkReadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.category.empty()) obj["category"] = toJsonValue(value.category);
  if (auto* alt = std::get_if<::tokuly::notify::v1::MarkReadRequest::Oneof_target_ids>(&value.target)) {
    if (alt->value) obj["ids"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notify::v1::MarkReadRequest::Oneof_target_up_to_id>(&value.target)) {
    obj["upToId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notify::v1::MarkReadRequest::Oneof_target_all>(&value.target)) {
    obj["all"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::MarkReadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("ids")) {
    auto tmp = std::make_unique<::tokuly::notify::v1::NotificationIds>();
    fromJsonValue(json["ids"], *tmp);
    out.target = ::tokuly::notify::v1::MarkReadRequest::Oneof_target_ids{std::move(tmp)};
  }
  if (json.contains("upToId")) {
    ::tokuly::notify::v1::MarkReadRequest::Oneof_target_up_to_id alt;
    fromJsonValue(json["upToId"], alt.value);
    out.target = std::move(alt);
  }
  if (json.contains("all")) {
    ::tokuly::notify::v1::MarkReadRequest::Oneof_target_all alt;
    fromJsonValue(json["all"], alt.value);
    out.target = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::notify::v1::MarkReadRequest& a, const ::tokuly::notify::v1::MarkReadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::MarkReadRequest& a, const ::tokuly::notify::v1::MarkReadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::MarkReadResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.marked_count != 0) obj["markedCount"] = toJsonValue(value.marked_count);
  if (value.unread) obj["unread"] = toJsonValue(*value.unread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::MarkReadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("markedCount")) fromJsonValue(json["markedCount"], out.marked_count);
  if (json.contains("unread")) fromJsonValue(json["unread"], out.unread);
}
inline bool operator==(const ::tokuly::notify::v1::MarkReadResponse& a, const ::tokuly::notify::v1::MarkReadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::MarkReadResponse& a, const ::tokuly::notify::v1::MarkReadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::MuteUserRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::MuteUserRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::notify::v1::MuteUserRequest& a, const ::tokuly::notify::v1::MuteUserRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::MuteUserRequest& a, const ::tokuly::notify::v1::MuteUserRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::MuteUserResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::MuteUserResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notify::v1::MuteUserResponse& a, const ::tokuly::notify::v1::MuteUserResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::MuteUserResponse& a, const ::tokuly::notify::v1::MuteUserResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::MutedUser& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.muted_at.seconds != 0 || value.muted_at.nanos != 0) obj["mutedAt"] = toJsonValue(value.muted_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::MutedUser& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("mutedAt")) fromJsonValue(json["mutedAt"], out.muted_at);
}
inline bool operator==(const ::tokuly::notify::v1::MutedUser& a, const ::tokuly::notify::v1::MutedUser& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::MutedUser& a, const ::tokuly::notify::v1::MutedUser& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::Notification& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.kind.empty()) obj["kind"] = toJsonValue(value.kind);
  if (!value.category.empty()) obj["category"] = toJsonValue(value.category);
  if (value.actor) obj["actor"] = toJsonValue(*value.actor);
  if (!value.title.empty()) obj["title"] = toJsonValue(value.title);
  if (!value.body.empty()) obj["body"] = toJsonValue(value.body);
  if (!value.image_url.empty()) obj["imageUrl"] = toJsonValue(value.image_url);
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  if (value.subject) obj["subject"] = toJsonValue(*value.subject);
  if (!value.collapse_key.empty()) obj["collapseKey"] = toJsonValue(value.collapse_key);
  if (value.group_count != 0) obj["groupCount"] = toJsonValue(value.group_count);
  if (value.read != 0) obj["read"] = toJsonValue(value.read);
  if (value.read_at.seconds != 0 || value.read_at.nanos != 0) obj["readAt"] = toJsonValue(value.read_at);
  if (value.occurred_at.seconds != 0 || value.occurred_at.nanos != 0) obj["occurredAt"] = toJsonValue(value.occurred_at);
  if (!value.data_json.empty()) obj["dataJson"] = toJsonValue(value.data_json);
  if (value.urgent != 0) obj["urgent"] = toJsonValue(value.urgent);
  if (value.actor_unnamed != 0) obj["actorUnnamed"] = toJsonValue(value.actor_unnamed);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::Notification& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("category")) fromJsonValue(json["category"], out.category);
  if (json.contains("actor")) fromJsonValue(json["actor"], out.actor);
  if (json.contains("title")) fromJsonValue(json["title"], out.title);
  if (json.contains("body")) fromJsonValue(json["body"], out.body);
  if (json.contains("imageUrl")) fromJsonValue(json["imageUrl"], out.image_url);
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
  if (json.contains("subject")) fromJsonValue(json["subject"], out.subject);
  if (json.contains("collapseKey")) fromJsonValue(json["collapseKey"], out.collapse_key);
  if (json.contains("groupCount")) fromJsonValue(json["groupCount"], out.group_count);
  if (json.contains("read")) fromJsonValue(json["read"], out.read);
  if (json.contains("readAt")) fromJsonValue(json["readAt"], out.read_at);
  if (json.contains("occurredAt")) fromJsonValue(json["occurredAt"], out.occurred_at);
  if (json.contains("dataJson")) fromJsonValue(json["dataJson"], out.data_json);
  if (json.contains("urgent")) fromJsonValue(json["urgent"], out.urgent);
  if (json.contains("actorUnnamed")) fromJsonValue(json["actorUnnamed"], out.actor_unnamed);
}
inline bool operator==(const ::tokuly::notify::v1::Notification& a, const ::tokuly::notify::v1::Notification& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::Notification& a, const ::tokuly::notify::v1::Notification& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::NotificationIds& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.ids.empty()) obj["ids"] = toJsonValue(value.ids);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::NotificationIds& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("ids")) fromJsonValue(json["ids"], out.ids);
}
inline bool operator==(const ::tokuly::notify::v1::NotificationIds& a, const ::tokuly::notify::v1::NotificationIds& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::NotificationIds& a, const ::tokuly::notify::v1::NotificationIds& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::NotificationReceived& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.notification) obj["notification"] = toJsonValue(*value.notification);
  if (value.unread) obj["unread"] = toJsonValue(*value.unread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::NotificationReceived& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("notification")) fromJsonValue(json["notification"], out.notification);
  if (json.contains("unread")) fromJsonValue(json["unread"], out.unread);
}
inline bool operator==(const ::tokuly::notify::v1::NotificationReceived& a, const ::tokuly::notify::v1::NotificationReceived& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::NotificationReceived& a, const ::tokuly::notify::v1::NotificationReceived& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::NotificationsRead& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.notification_ids.empty()) obj["notificationIds"] = toJsonValue(value.notification_ids);
  if (value.bulk != 0) obj["bulk"] = toJsonValue(value.bulk);
  if (value.unread) obj["unread"] = toJsonValue(*value.unread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::NotificationsRead& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("notificationIds")) fromJsonValue(json["notificationIds"], out.notification_ids);
  if (json.contains("bulk")) fromJsonValue(json["bulk"], out.bulk);
  if (json.contains("unread")) fromJsonValue(json["unread"], out.unread);
}
inline bool operator==(const ::tokuly::notify::v1::NotificationsRead& a, const ::tokuly::notify::v1::NotificationsRead& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::NotificationsRead& a, const ::tokuly::notify::v1::NotificationsRead& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::NotificationsRemoved& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.notification_ids.empty()) obj["notificationIds"] = toJsonValue(value.notification_ids);
  if (value.bulk != 0) obj["bulk"] = toJsonValue(value.bulk);
  if (value.unread) obj["unread"] = toJsonValue(*value.unread);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::NotificationsRemoved& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("notificationIds")) fromJsonValue(json["notificationIds"], out.notification_ids);
  if (json.contains("bulk")) fromJsonValue(json["bulk"], out.bulk);
  if (json.contains("unread")) fromJsonValue(json["unread"], out.unread);
}
inline bool operator==(const ::tokuly::notify::v1::NotificationsRemoved& a, const ::tokuly::notify::v1::NotificationsRemoved& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::NotificationsRemoved& a, const ::tokuly::notify::v1::NotificationsRemoved& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::NotifyEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::notify::v1::NotifyEvent::Oneof_event_received>(&value.event)) {
    if (alt->value) obj["received"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notify::v1::NotifyEvent::Oneof_event_read>(&value.event)) {
    if (alt->value) obj["read"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notify::v1::NotifyEvent::Oneof_event_removed>(&value.event)) {
    if (alt->value) obj["removed"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::NotifyEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("received")) {
    auto tmp = std::make_unique<::tokuly::notify::v1::NotificationReceived>();
    fromJsonValue(json["received"], *tmp);
    out.event = ::tokuly::notify::v1::NotifyEvent::Oneof_event_received{std::move(tmp)};
  }
  if (json.contains("read")) {
    auto tmp = std::make_unique<::tokuly::notify::v1::NotificationsRead>();
    fromJsonValue(json["read"], *tmp);
    out.event = ::tokuly::notify::v1::NotifyEvent::Oneof_event_read{std::move(tmp)};
  }
  if (json.contains("removed")) {
    auto tmp = std::make_unique<::tokuly::notify::v1::NotificationsRemoved>();
    fromJsonValue(json["removed"], *tmp);
    out.event = ::tokuly::notify::v1::NotifyEvent::Oneof_event_removed{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::notify::v1::NotifyEvent& a, const ::tokuly::notify::v1::NotifyEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::NotifyEvent& a, const ::tokuly::notify::v1::NotifyEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::PausePushRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::PausePushRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
}
inline bool operator==(const ::tokuly::notify::v1::PausePushRequest& a, const ::tokuly::notify::v1::PausePushRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::PausePushRequest& a, const ::tokuly::notify::v1::PausePushRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::PausePushResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.preferences) obj["preferences"] = toJsonValue(*value.preferences);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::PausePushResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("preferences")) fromJsonValue(json["preferences"], out.preferences);
}
inline bool operator==(const ::tokuly::notify::v1::PausePushResponse& a, const ::tokuly::notify::v1::PausePushResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::PausePushResponse& a, const ::tokuly::notify::v1::PausePushResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::Preferences& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.categories.empty()) obj["categories"] = toJsonValue(value.categories);
  if (value.quiet_hours) obj["quietHours"] = toJsonValue(*value.quiet_hours);
  if (value.push_pause) obj["pushPause"] = toJsonValue(*value.push_pause);
  if (!value.time_zone.empty()) obj["timeZone"] = toJsonValue(value.time_zone);
  if (value.quiet_now != 0) obj["quietNow"] = toJsonValue(value.quiet_now);
  if (static_cast<int32_t>(value.push_preview) != 0) obj["pushPreview"] = toJsonValue(value.push_preview);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::Preferences& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("categories")) fromJsonValue(json["categories"], out.categories);
  if (json.contains("quietHours")) fromJsonValue(json["quietHours"], out.quiet_hours);
  if (json.contains("pushPause")) fromJsonValue(json["pushPause"], out.push_pause);
  if (json.contains("timeZone")) fromJsonValue(json["timeZone"], out.time_zone);
  if (json.contains("quietNow")) fromJsonValue(json["quietNow"], out.quiet_now);
  if (json.contains("pushPreview")) fromJsonValue(json["pushPreview"], out.push_preview);
}
inline bool operator==(const ::tokuly::notify::v1::Preferences& a, const ::tokuly::notify::v1::Preferences& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::Preferences& a, const ::tokuly::notify::v1::Preferences& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::PushDevice& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.channel) != 0) obj["channel"] = toJsonValue(value.channel);
  if (static_cast<int32_t>(value.platform) != 0) obj["platform"] = toJsonValue(value.platform);
  if (!value.locale.empty()) obj["locale"] = toJsonValue(value.locale);
  if (!value.device_name.empty()) obj["deviceName"] = toJsonValue(value.device_name);
  if (value.current != 0) obj["current"] = toJsonValue(value.current);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.last_delivered_at.seconds != 0 || value.last_delivered_at.nanos != 0) obj["lastDeliveredAt"] = toJsonValue(value.last_delivered_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::PushDevice& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("channel")) fromJsonValue(json["channel"], out.channel);
  if (json.contains("platform")) fromJsonValue(json["platform"], out.platform);
  if (json.contains("locale")) fromJsonValue(json["locale"], out.locale);
  if (json.contains("deviceName")) fromJsonValue(json["deviceName"], out.device_name);
  if (json.contains("current")) fromJsonValue(json["current"], out.current);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("lastDeliveredAt")) fromJsonValue(json["lastDeliveredAt"], out.last_delivered_at);
}
inline bool operator==(const ::tokuly::notify::v1::PushDevice& a, const ::tokuly::notify::v1::PushDevice& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::PushDevice& a, const ::tokuly::notify::v1::PushDevice& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::PushPause& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.paused != 0) obj["paused"] = toJsonValue(value.paused);
  if (value.until.seconds != 0 || value.until.nanos != 0) obj["until"] = toJsonValue(value.until);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::PushPause& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("paused")) fromJsonValue(json["paused"], out.paused);
  if (json.contains("until")) fromJsonValue(json["until"], out.until);
}
inline bool operator==(const ::tokuly::notify::v1::PushPause& a, const ::tokuly::notify::v1::PushPause& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::PushPause& a, const ::tokuly::notify::v1::PushPause& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::QuietHours& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  if (value.start_minute != 0) obj["startMinute"] = toJsonValue(value.start_minute);
  if (value.end_minute != 0) obj["endMinute"] = toJsonValue(value.end_minute);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::QuietHours& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
  if (json.contains("startMinute")) fromJsonValue(json["startMinute"], out.start_minute);
  if (json.contains("endMinute")) fromJsonValue(json["endMinute"], out.end_minute);
}
inline bool operator==(const ::tokuly::notify::v1::QuietHours& a, const ::tokuly::notify::v1::QuietHours& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::QuietHours& a, const ::tokuly::notify::v1::QuietHours& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::RegisterDeviceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.platform) != 0) obj["platform"] = toJsonValue(value.platform);
  if (!value.locale.empty()) obj["locale"] = toJsonValue(value.locale);
  if (!value.device_name.empty()) obj["deviceName"] = toJsonValue(value.device_name);
  if (auto* alt = std::get_if<::tokuly::notify::v1::RegisterDeviceRequest::Oneof_token_web_push>(&value.token)) {
    if (alt->value) obj["webPush"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notify::v1::RegisterDeviceRequest::Oneof_token_fcm_token>(&value.token)) {
    obj["fcmToken"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notify::v1::RegisterDeviceRequest::Oneof_token_apns>(&value.token)) {
    if (alt->value) obj["apns"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::notify::v1::RegisterDeviceRequest::Oneof_token_apns_voip>(&value.token)) {
    if (alt->value) obj["apnsVoip"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::RegisterDeviceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("platform")) fromJsonValue(json["platform"], out.platform);
  if (json.contains("locale")) fromJsonValue(json["locale"], out.locale);
  if (json.contains("deviceName")) fromJsonValue(json["deviceName"], out.device_name);
  if (json.contains("webPush")) {
    auto tmp = std::make_unique<::tokuly::notify::v1::WebPushSubscription>();
    fromJsonValue(json["webPush"], *tmp);
    out.token = ::tokuly::notify::v1::RegisterDeviceRequest::Oneof_token_web_push{std::move(tmp)};
  }
  if (json.contains("fcmToken")) {
    ::tokuly::notify::v1::RegisterDeviceRequest::Oneof_token_fcm_token alt;
    fromJsonValue(json["fcmToken"], alt.value);
    out.token = std::move(alt);
  }
  if (json.contains("apns")) {
    auto tmp = std::make_unique<::tokuly::notify::v1::ApnsToken>();
    fromJsonValue(json["apns"], *tmp);
    out.token = ::tokuly::notify::v1::RegisterDeviceRequest::Oneof_token_apns{std::move(tmp)};
  }
  if (json.contains("apnsVoip")) {
    auto tmp = std::make_unique<::tokuly::notify::v1::ApnsToken>();
    fromJsonValue(json["apnsVoip"], *tmp);
    out.token = ::tokuly::notify::v1::RegisterDeviceRequest::Oneof_token_apns_voip{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::notify::v1::RegisterDeviceRequest& a, const ::tokuly::notify::v1::RegisterDeviceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::RegisterDeviceRequest& a, const ::tokuly::notify::v1::RegisterDeviceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::RegisterDeviceResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.device) obj["device"] = toJsonValue(*value.device);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::RegisterDeviceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("device")) fromJsonValue(json["device"], out.device);
}
inline bool operator==(const ::tokuly::notify::v1::RegisterDeviceResponse& a, const ::tokuly::notify::v1::RegisterDeviceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::RegisterDeviceResponse& a, const ::tokuly::notify::v1::RegisterDeviceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ResumePushRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ResumePushRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notify::v1::ResumePushRequest& a, const ::tokuly::notify::v1::ResumePushRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::ResumePushRequest& a, const ::tokuly::notify::v1::ResumePushRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::ResumePushResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.preferences) obj["preferences"] = toJsonValue(*value.preferences);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::ResumePushResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("preferences")) fromJsonValue(json["preferences"], out.preferences);
}
inline bool operator==(const ::tokuly::notify::v1::ResumePushResponse& a, const ::tokuly::notify::v1::ResumePushResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::ResumePushResponse& a, const ::tokuly::notify::v1::ResumePushResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::SendTestPushRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::SendTestPushRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notify::v1::SendTestPushRequest& a, const ::tokuly::notify::v1::SendTestPushRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::SendTestPushRequest& a, const ::tokuly::notify::v1::SendTestPushRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::SendTestPushResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.device_count != 0) obj["deviceCount"] = toJsonValue(value.device_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::SendTestPushResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("deviceCount")) fromJsonValue(json["deviceCount"], out.device_count);
}
inline bool operator==(const ::tokuly::notify::v1::SendTestPushResponse& a, const ::tokuly::notify::v1::SendTestPushResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::SendTestPushResponse& a, const ::tokuly::notify::v1::SendTestPushResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UnmuteUserRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UnmuteUserRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::notify::v1::UnmuteUserRequest& a, const ::tokuly::notify::v1::UnmuteUserRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::UnmuteUserRequest& a, const ::tokuly::notify::v1::UnmuteUserRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UnmuteUserResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UnmuteUserResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notify::v1::UnmuteUserResponse& a, const ::tokuly::notify::v1::UnmuteUserResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::UnmuteUserResponse& a, const ::tokuly::notify::v1::UnmuteUserResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UnreadCount& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.total != 0) obj["total"] = toJsonValue(value.total);
  if (!value.by_category.empty()) obj["byCategory"] = toJsonValue(value.by_category);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UnreadCount& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("total")) fromJsonValue(json["total"], out.total);
  if (json.contains("byCategory")) fromJsonValue(json["byCategory"], out.by_category);
}
inline bool operator==(const ::tokuly::notify::v1::UnreadCount& a, const ::tokuly::notify::v1::UnreadCount& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::UnreadCount& a, const ::tokuly::notify::v1::UnreadCount& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UnreadCount::ByCategoryEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.key.empty()) obj["key"] = toJsonValue(value.key);
  if (value.value != 0) obj["value"] = toJsonValue(value.value);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UnreadCount::ByCategoryEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("key")) fromJsonValue(json["key"], out.key);
  if (json.contains("value")) fromJsonValue(json["value"], out.value);
}
inline bool operator==(const ::tokuly::notify::v1::UnreadCount::ByCategoryEntry& a, const ::tokuly::notify::v1::UnreadCount::ByCategoryEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::UnreadCount::ByCategoryEntry& a, const ::tokuly::notify::v1::UnreadCount::ByCategoryEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UnregisterDeviceRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.device_id.empty()) obj["deviceId"] = toJsonValue(value.device_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UnregisterDeviceRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("deviceId")) fromJsonValue(json["deviceId"], out.device_id);
}
inline bool operator==(const ::tokuly::notify::v1::UnregisterDeviceRequest& a, const ::tokuly::notify::v1::UnregisterDeviceRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::UnregisterDeviceRequest& a, const ::tokuly::notify::v1::UnregisterDeviceRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UnregisterDeviceResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UnregisterDeviceResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::notify::v1::UnregisterDeviceResponse& a, const ::tokuly::notify::v1::UnregisterDeviceResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::UnregisterDeviceResponse& a, const ::tokuly::notify::v1::UnregisterDeviceResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UpdatePreferencesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.categories.empty()) obj["categories"] = toJsonValue(value.categories);
  if (value.quiet_hours) obj["quietHours"] = toJsonValue(*value.quiet_hours);
  if (static_cast<int32_t>(value.push_preview) != 0) obj["pushPreview"] = toJsonValue(value.push_preview);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UpdatePreferencesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("categories")) fromJsonValue(json["categories"], out.categories);
  if (json.contains("quietHours")) fromJsonValue(json["quietHours"], out.quiet_hours);
  if (json.contains("pushPreview")) fromJsonValue(json["pushPreview"], out.push_preview);
}
inline bool operator==(const ::tokuly::notify::v1::UpdatePreferencesRequest& a, const ::tokuly::notify::v1::UpdatePreferencesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::UpdatePreferencesRequest& a, const ::tokuly::notify::v1::UpdatePreferencesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::UpdatePreferencesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.preferences) obj["preferences"] = toJsonValue(*value.preferences);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::UpdatePreferencesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("preferences")) fromJsonValue(json["preferences"], out.preferences);
}
inline bool operator==(const ::tokuly::notify::v1::UpdatePreferencesResponse& a, const ::tokuly::notify::v1::UpdatePreferencesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::UpdatePreferencesResponse& a, const ::tokuly::notify::v1::UpdatePreferencesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::notify::v1::WebPushSubscription& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.endpoint.empty()) obj["endpoint"] = toJsonValue(value.endpoint);
  if (!value.p256dh.empty()) obj["p256dh"] = toJsonValue(value.p256dh);
  if (!value.auth.empty()) obj["auth"] = toJsonValue(value.auth);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::notify::v1::WebPushSubscription& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("endpoint")) fromJsonValue(json["endpoint"], out.endpoint);
  if (json.contains("p256dh")) fromJsonValue(json["p256dh"], out.p256dh);
  if (json.contains("auth")) fromJsonValue(json["auth"], out.auth);
}
inline bool operator==(const ::tokuly::notify::v1::WebPushSubscription& a, const ::tokuly::notify::v1::WebPushSubscription& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::notify::v1::WebPushSubscription& a, const ::tokuly::notify::v1::WebPushSubscription& b) { return !(a == b); }

}  // namespace v1
}  // namespace notify
}  // namespace tokuly

