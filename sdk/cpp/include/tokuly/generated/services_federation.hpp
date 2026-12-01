// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/federation/v1/federation.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_federation.hpp"

namespace tokuly {
namespace federation {
namespace v1 {
// tokuly.federation.v1.FederationAdminService — 3 RPCs.
class FederationAdminServiceClient {
 public:
  explicit FederationAdminServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.federation.v1.FederationAdminService"; }

  ::tokuly::federation::v1::ListInstancesResponse listInstances(const ::tokuly::federation::v1::ListInstancesRequest& request) {
    return client_.call<::tokuly::federation::v1::ListInstancesRequest, ::tokuly::federation::v1::ListInstancesResponse>("/tokuly.federation.v1.FederationAdminService/ListInstances", request);
  }
  ::tokuly::federation::v1::SetInstancePolicyResponse setInstancePolicy(const ::tokuly::federation::v1::SetInstancePolicyRequest& request) {
    return client_.call<::tokuly::federation::v1::SetInstancePolicyRequest, ::tokuly::federation::v1::SetInstancePolicyResponse>("/tokuly.federation.v1.FederationAdminService/SetInstancePolicy", request);
  }
  ::tokuly::federation::v1::ListInstanceActionsResponse listInstanceActions(const ::tokuly::federation::v1::ListInstanceActionsRequest& request) {
    return client_.call<::tokuly::federation::v1::ListInstanceActionsRequest, ::tokuly::federation::v1::ListInstanceActionsResponse>("/tokuly.federation.v1.FederationAdminService/ListInstanceActions", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace federation
}  // namespace tokuly

namespace tokuly {
namespace federation {
namespace v1 {
// tokuly.federation.v1.FederationService — 14 RPCs.
class FederationServiceClient {
 public:
  explicit FederationServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.federation.v1.FederationService"; }

  ::tokuly::federation::v1::GetFederationSettingsResponse getFederationSettings(const ::tokuly::federation::v1::GetFederationSettingsRequest& request) {
    return client_.call<::tokuly::federation::v1::GetFederationSettingsRequest, ::tokuly::federation::v1::GetFederationSettingsResponse>("/tokuly.federation.v1.FederationService/GetFederationSettings", request);
  }
  ::tokuly::federation::v1::UpdateFederationSettingsResponse updateFederationSettings(const ::tokuly::federation::v1::UpdateFederationSettingsRequest& request) {
    return client_.call<::tokuly::federation::v1::UpdateFederationSettingsRequest, ::tokuly::federation::v1::UpdateFederationSettingsResponse>("/tokuly.federation.v1.FederationService/UpdateFederationSettings", request);
  }
  ::tokuly::federation::v1::RotateFederationKeyResponse rotateFederationKey(const ::tokuly::federation::v1::RotateFederationKeyRequest& request) {
    return client_.call<::tokuly::federation::v1::RotateFederationKeyRequest, ::tokuly::federation::v1::RotateFederationKeyResponse>("/tokuly.federation.v1.FederationService/RotateFederationKey", request);
  }
  ::tokuly::federation::v1::ListRemoteFollowersResponse listRemoteFollowers(const ::tokuly::federation::v1::ListRemoteFollowersRequest& request) {
    return client_.call<::tokuly::federation::v1::ListRemoteFollowersRequest, ::tokuly::federation::v1::ListRemoteFollowersResponse>("/tokuly.federation.v1.FederationService/ListRemoteFollowers", request);
  }
  ::tokuly::federation::v1::RemoveRemoteFollowerResponse removeRemoteFollower(const ::tokuly::federation::v1::RemoveRemoteFollowerRequest& request) {
    return client_.call<::tokuly::federation::v1::RemoveRemoteFollowerRequest, ::tokuly::federation::v1::RemoveRemoteFollowerResponse>("/tokuly.federation.v1.FederationService/RemoveRemoteFollower", request);
  }
  ::tokuly::federation::v1::LookUpRemoteAccountResponse lookUpRemoteAccount(const ::tokuly::federation::v1::LookUpRemoteAccountRequest& request) {
    return client_.call<::tokuly::federation::v1::LookUpRemoteAccountRequest, ::tokuly::federation::v1::LookUpRemoteAccountResponse>("/tokuly.federation.v1.FederationService/LookUpRemoteAccount", request);
  }
  ::tokuly::federation::v1::FollowRemoteAccountResponse followRemoteAccount(const ::tokuly::federation::v1::FollowRemoteAccountRequest& request) {
    return client_.call<::tokuly::federation::v1::FollowRemoteAccountRequest, ::tokuly::federation::v1::FollowRemoteAccountResponse>("/tokuly.federation.v1.FederationService/FollowRemoteAccount", request);
  }
  ::tokuly::federation::v1::UnfollowRemoteAccountResponse unfollowRemoteAccount(const ::tokuly::federation::v1::UnfollowRemoteAccountRequest& request) {
    return client_.call<::tokuly::federation::v1::UnfollowRemoteAccountRequest, ::tokuly::federation::v1::UnfollowRemoteAccountResponse>("/tokuly.federation.v1.FederationService/UnfollowRemoteAccount", request);
  }
  ::tokuly::federation::v1::ListRemoteFollowingResponse listRemoteFollowing(const ::tokuly::federation::v1::ListRemoteFollowingRequest& request) {
    return client_.call<::tokuly::federation::v1::ListRemoteFollowingRequest, ::tokuly::federation::v1::ListRemoteFollowingResponse>("/tokuly.federation.v1.FederationService/ListRemoteFollowing", request);
  }
  ::tokuly::federation::v1::BlockRemoteAccountResponse blockRemoteAccount(const ::tokuly::federation::v1::BlockRemoteAccountRequest& request) {
    return client_.call<::tokuly::federation::v1::BlockRemoteAccountRequest, ::tokuly::federation::v1::BlockRemoteAccountResponse>("/tokuly.federation.v1.FederationService/BlockRemoteAccount", request);
  }
  ::tokuly::federation::v1::UnblockRemoteAccountResponse unblockRemoteAccount(const ::tokuly::federation::v1::UnblockRemoteAccountRequest& request) {
    return client_.call<::tokuly::federation::v1::UnblockRemoteAccountRequest, ::tokuly::federation::v1::UnblockRemoteAccountResponse>("/tokuly.federation.v1.FederationService/UnblockRemoteAccount", request);
  }
  ::tokuly::federation::v1::HideRemoteServerResponse hideRemoteServer(const ::tokuly::federation::v1::HideRemoteServerRequest& request) {
    return client_.call<::tokuly::federation::v1::HideRemoteServerRequest, ::tokuly::federation::v1::HideRemoteServerResponse>("/tokuly.federation.v1.FederationService/HideRemoteServer", request);
  }
  ::tokuly::federation::v1::UnhideRemoteServerResponse unhideRemoteServer(const ::tokuly::federation::v1::UnhideRemoteServerRequest& request) {
    return client_.call<::tokuly::federation::v1::UnhideRemoteServerRequest, ::tokuly::federation::v1::UnhideRemoteServerResponse>("/tokuly.federation.v1.FederationService/UnhideRemoteServer", request);
  }
  ::tokuly::federation::v1::ListHiddenRemoteServersResponse listHiddenRemoteServers(const ::tokuly::federation::v1::ListHiddenRemoteServersRequest& request) {
    return client_.call<::tokuly::federation::v1::ListHiddenRemoteServersRequest, ::tokuly::federation::v1::ListHiddenRemoteServersResponse>("/tokuly.federation.v1.FederationService/ListHiddenRemoteServers", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace federation
}  // namespace tokuly

