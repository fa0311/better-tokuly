// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/notify/v1/notify.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_notify.hpp"

namespace tokuly {
namespace notify {
namespace v1 {
// tokuly.notify.v1.InboxService — 5 RPCs.
class InboxServiceClient {
 public:
  explicit InboxServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.notify.v1.InboxService"; }

  ::tokuly::notify::v1::ListNotificationsResponse listNotifications(const ::tokuly::notify::v1::ListNotificationsRequest& request) {
    return client_.call<::tokuly::notify::v1::ListNotificationsRequest, ::tokuly::notify::v1::ListNotificationsResponse>("/tokuly.notify.v1.InboxService/ListNotifications", request);
  }
  ::tokuly::notify::v1::GetUnreadCountResponse getUnreadCount(const ::tokuly::notify::v1::GetUnreadCountRequest& request) {
    return client_.call<::tokuly::notify::v1::GetUnreadCountRequest, ::tokuly::notify::v1::GetUnreadCountResponse>("/tokuly.notify.v1.InboxService/GetUnreadCount", request);
  }
  ::tokuly::notify::v1::MarkReadResponse markRead(const ::tokuly::notify::v1::MarkReadRequest& request) {
    return client_.call<::tokuly::notify::v1::MarkReadRequest, ::tokuly::notify::v1::MarkReadResponse>("/tokuly.notify.v1.InboxService/MarkRead", request);
  }
  ::tokuly::notify::v1::DeleteNotificationsResponse deleteNotifications(const ::tokuly::notify::v1::DeleteNotificationsRequest& request) {
    return client_.call<::tokuly::notify::v1::DeleteNotificationsRequest, ::tokuly::notify::v1::DeleteNotificationsResponse>("/tokuly.notify.v1.InboxService/DeleteNotifications", request);
  }
  ::tokuly::notify::v1::ClearNotificationsResponse clearNotifications(const ::tokuly::notify::v1::ClearNotificationsRequest& request) {
    return client_.call<::tokuly::notify::v1::ClearNotificationsRequest, ::tokuly::notify::v1::ClearNotificationsResponse>("/tokuly.notify.v1.InboxService/ClearNotifications", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace notify
}  // namespace tokuly

namespace tokuly {
namespace notify {
namespace v1 {
// tokuly.notify.v1.PreferencesService — 7 RPCs.
class PreferencesServiceClient {
 public:
  explicit PreferencesServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.notify.v1.PreferencesService"; }

  ::tokuly::notify::v1::GetPreferencesResponse getPreferences(const ::tokuly::notify::v1::GetPreferencesRequest& request) {
    return client_.call<::tokuly::notify::v1::GetPreferencesRequest, ::tokuly::notify::v1::GetPreferencesResponse>("/tokuly.notify.v1.PreferencesService/GetPreferences", request);
  }
  ::tokuly::notify::v1::UpdatePreferencesResponse updatePreferences(const ::tokuly::notify::v1::UpdatePreferencesRequest& request) {
    return client_.call<::tokuly::notify::v1::UpdatePreferencesRequest, ::tokuly::notify::v1::UpdatePreferencesResponse>("/tokuly.notify.v1.PreferencesService/UpdatePreferences", request);
  }
  ::tokuly::notify::v1::PausePushResponse pausePush(const ::tokuly::notify::v1::PausePushRequest& request) {
    return client_.call<::tokuly::notify::v1::PausePushRequest, ::tokuly::notify::v1::PausePushResponse>("/tokuly.notify.v1.PreferencesService/PausePush", request);
  }
  ::tokuly::notify::v1::ResumePushResponse resumePush(const ::tokuly::notify::v1::ResumePushRequest& request) {
    return client_.call<::tokuly::notify::v1::ResumePushRequest, ::tokuly::notify::v1::ResumePushResponse>("/tokuly.notify.v1.PreferencesService/ResumePush", request);
  }
  ::tokuly::notify::v1::MuteUserResponse muteUser(const ::tokuly::notify::v1::MuteUserRequest& request) {
    return client_.call<::tokuly::notify::v1::MuteUserRequest, ::tokuly::notify::v1::MuteUserResponse>("/tokuly.notify.v1.PreferencesService/MuteUser", request);
  }
  ::tokuly::notify::v1::UnmuteUserResponse unmuteUser(const ::tokuly::notify::v1::UnmuteUserRequest& request) {
    return client_.call<::tokuly::notify::v1::UnmuteUserRequest, ::tokuly::notify::v1::UnmuteUserResponse>("/tokuly.notify.v1.PreferencesService/UnmuteUser", request);
  }
  ::tokuly::notify::v1::ListMutedUsersResponse listMutedUsers(const ::tokuly::notify::v1::ListMutedUsersRequest& request) {
    return client_.call<::tokuly::notify::v1::ListMutedUsersRequest, ::tokuly::notify::v1::ListMutedUsersResponse>("/tokuly.notify.v1.PreferencesService/ListMutedUsers", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace notify
}  // namespace tokuly

namespace tokuly {
namespace notify {
namespace v1 {
// tokuly.notify.v1.PushService — 5 RPCs.
class PushServiceClient {
 public:
  explicit PushServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.notify.v1.PushService"; }

  ::tokuly::notify::v1::GetPushConfigResponse getPushConfig(const ::tokuly::notify::v1::GetPushConfigRequest& request) {
    return client_.call<::tokuly::notify::v1::GetPushConfigRequest, ::tokuly::notify::v1::GetPushConfigResponse>("/tokuly.notify.v1.PushService/GetPushConfig", request);
  }
  ::tokuly::notify::v1::RegisterDeviceResponse registerDevice(const ::tokuly::notify::v1::RegisterDeviceRequest& request) {
    return client_.call<::tokuly::notify::v1::RegisterDeviceRequest, ::tokuly::notify::v1::RegisterDeviceResponse>("/tokuly.notify.v1.PushService/RegisterDevice", request);
  }
  ::tokuly::notify::v1::UnregisterDeviceResponse unregisterDevice(const ::tokuly::notify::v1::UnregisterDeviceRequest& request) {
    return client_.call<::tokuly::notify::v1::UnregisterDeviceRequest, ::tokuly::notify::v1::UnregisterDeviceResponse>("/tokuly.notify.v1.PushService/UnregisterDevice", request);
  }
  ::tokuly::notify::v1::ListDevicesResponse listDevices(const ::tokuly::notify::v1::ListDevicesRequest& request) {
    return client_.call<::tokuly::notify::v1::ListDevicesRequest, ::tokuly::notify::v1::ListDevicesResponse>("/tokuly.notify.v1.PushService/ListDevices", request);
  }
  ::tokuly::notify::v1::SendTestPushResponse sendTestPush(const ::tokuly::notify::v1::SendTestPushRequest& request) {
    return client_.call<::tokuly::notify::v1::SendTestPushRequest, ::tokuly::notify::v1::SendTestPushResponse>("/tokuly.notify.v1.PushService/SendTestPush", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace notify
}  // namespace tokuly

