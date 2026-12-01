// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/federation/v1/federation.proto), generator cpp-generate/1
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
namespace federation {
namespace v1 {
struct BlockRemoteAccountRequest;
struct BlockRemoteAccountResponse;
struct FederationSettings;
struct FollowRemoteAccountRequest;
struct FollowRemoteAccountResponse;
struct GetFederationSettingsRequest;
struct GetFederationSettingsResponse;
struct HideRemoteServerRequest;
struct HideRemoteServerResponse;
struct Instance;
struct InstanceAction;
struct ListHiddenRemoteServersRequest;
struct ListHiddenRemoteServersResponse;
struct ListInstanceActionsRequest;
struct ListInstanceActionsResponse;
struct ListInstancesRequest;
struct ListInstancesResponse;
struct ListRemoteFollowersRequest;
struct ListRemoteFollowersResponse;
struct ListRemoteFollowingRequest;
struct ListRemoteFollowingResponse;
struct LookUpRemoteAccountRequest;
struct LookUpRemoteAccountResponse;
struct RemoteAccount;
struct RemoteEmoji;
struct RemoteFollower;
struct RemoteProfileField;
struct RemoveRemoteFollowerRequest;
struct RemoveRemoteFollowerResponse;
struct RotateFederationKeyRequest;
struct RotateFederationKeyResponse;
struct SetInstancePolicyRequest;
struct SetInstancePolicyResponse;
struct UnblockRemoteAccountRequest;
struct UnblockRemoteAccountResponse;
struct UnfollowRemoteAccountRequest;
struct UnfollowRemoteAccountResponse;
struct UnhideRemoteServerRequest;
struct UnhideRemoteServerResponse;
struct UpdateFederationSettingsRequest;
struct UpdateFederationSettingsResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class FederationUnavailableReason : int32_t {
  FEDERATION_UNAVAILABLE_REASON_UNSPECIFIED = 0,
  FEDERATION_UNAVAILABLE_REASON_SERVER = 1,
  FEDERATION_UNAVAILABLE_REASON_MINOR = 2,
};

enum class InstancePolicy : int32_t {
  INSTANCE_POLICY_UNSPECIFIED = 0,
  INSTANCE_POLICY_SILENCE = 1,
  INSTANCE_POLICY_LIMIT = 2,
  INSTANCE_POLICY_SUSPEND = 3,
};

enum class RemoteFollowState : int32_t {
  REMOTE_FOLLOW_STATE_UNSPECIFIED = 0,
  REMOTE_FOLLOW_STATE_PENDING = 1,
  REMOTE_FOLLOW_STATE_FOLLOWING = 2,
};

struct BlockRemoteAccountRequest {
  std::string actor_url{};
};

struct BlockRemoteAccountResponse {
};

struct FederationSettings {
  bool enabled{};
  ::tokuly::federation::v1::FederationUnavailableReason unavailable_reason{};
  std::string address{};
  std::string actor_url{};
  ::tokuly::Timestamp key_created_at{};
  int32_t remote_follower_count{};
  int32_t remote_following_count{};
};

struct FollowRemoteAccountRequest {
  std::string actor_url{};
};

struct FollowRemoteAccountResponse {
  std::unique_ptr<::tokuly::federation::v1::RemoteAccount> account;
};

struct GetFederationSettingsRequest {
};

struct GetFederationSettingsResponse {
  std::unique_ptr<::tokuly::federation::v1::FederationSettings> settings;
};

struct HideRemoteServerRequest {
  std::string host{};
};

struct HideRemoteServerResponse {
};

struct Instance {
  std::string host{};
  ::tokuly::federation::v1::InstancePolicy policy{};
  std::string reason{};
  ::tokuly::Timestamp first_seen_at{};
  ::tokuly::Timestamp last_seen_at{};
  ::tokuly::Timestamp policy_changed_at{};
  int64_t account_count{};
  int64_t follower_count{};
  int64_t following_count{};
  int64_t interaction_count{};
};

struct InstanceAction {
  std::string id{};
  std::string host{};
  ::tokuly::federation::v1::InstancePolicy policy_before{};
  ::tokuly::federation::v1::InstancePolicy policy_after{};
  std::string reason{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> staff;
  ::tokuly::Timestamp created_at{};
};

struct ListHiddenRemoteServersRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListHiddenRemoteServersResponse {
  std::vector<std::string> hosts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListInstanceActionsRequest {
  std::string host{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListInstanceActionsResponse {
  std::vector<std::unique_ptr<::tokuly::federation::v1::InstanceAction>> actions;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListInstancesRequest {
  std::optional<::tokuly::federation::v1::InstancePolicy> policy;
  std::string query{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListInstancesResponse {
  std::vector<std::unique_ptr<::tokuly::federation::v1::Instance>> instances;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListRemoteFollowersRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListRemoteFollowersResponse {
  std::vector<std::unique_ptr<::tokuly::federation::v1::RemoteFollower>> followers;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListRemoteFollowingRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListRemoteFollowingResponse {
  std::vector<std::unique_ptr<::tokuly::federation::v1::RemoteAccount>> accounts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct LookUpRemoteAccountRequest {
  std::string address{};
};

struct LookUpRemoteAccountResponse {
  std::unique_ptr<::tokuly::federation::v1::RemoteAccount> account;
};

struct RemoteAccount {
  std::string actor_url{};
  std::string address{};
  std::string display_name{};
  std::string summary{};
  std::string profile_url{};
  bool bot{};
  ::tokuly::federation::v1::RemoteFollowState follow_state{};
  bool blocked{};
  bool server_hidden{};
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::Image> avatar;
  std::unique_ptr<::tokuly::common::v1::Image> header;
  std::vector<std::unique_ptr<::tokuly::federation::v1::RemoteProfileField>> fields;
  std::vector<std::unique_ptr<::tokuly::federation::v1::RemoteEmoji>> emojis;
};

struct RemoteEmoji {
  std::string name{};
  std::unique_ptr<::tokuly::common::v1::Image> image;
};

struct RemoteFollower {
  std::string id{};
  std::string actor_url{};
  std::string address{};
  std::string display_name{};
  std::string profile_url{};
  ::tokuly::Timestamp followed_at{};
};

struct RemoteProfileField {
  std::string name{};
  std::string value{};
};

struct RemoveRemoteFollowerRequest {
  std::string follower_id{};
  bool block{};
};

struct RemoveRemoteFollowerResponse {
};

struct RotateFederationKeyRequest {
};

struct RotateFederationKeyResponse {
  std::unique_ptr<::tokuly::federation::v1::FederationSettings> settings;
};

struct SetInstancePolicyRequest {
  std::string host{};
  ::tokuly::federation::v1::InstancePolicy policy{};
  std::string reason{};
};

struct SetInstancePolicyResponse {
};

struct UnblockRemoteAccountRequest {
  std::string actor_url{};
};

struct UnblockRemoteAccountResponse {
};

struct UnfollowRemoteAccountRequest {
  std::string actor_url{};
};

struct UnfollowRemoteAccountResponse {
};

struct UnhideRemoteServerRequest {
  std::string host{};
};

struct UnhideRemoteServerResponse {
};

struct UpdateFederationSettingsRequest {
  bool enabled{};
};

struct UpdateFederationSettingsResponse {
  std::unique_ptr<::tokuly::federation::v1::FederationSettings> settings;
};

inline ::tokuly::Json toJsonValue(::tokuly::federation::v1::FederationUnavailableReason value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::FederationUnavailableReason& out);
inline ::tokuly::Json toJsonValue(::tokuly::federation::v1::InstancePolicy value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::InstancePolicy& out);
inline ::tokuly::Json toJsonValue(::tokuly::federation::v1::RemoteFollowState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RemoteFollowState& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::BlockRemoteAccountRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::BlockRemoteAccountRequest& out);
inline bool operator==(const ::tokuly::federation::v1::BlockRemoteAccountRequest& a, const ::tokuly::federation::v1::BlockRemoteAccountRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::BlockRemoteAccountRequest& a, const ::tokuly::federation::v1::BlockRemoteAccountRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::BlockRemoteAccountResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::BlockRemoteAccountResponse& out);
inline bool operator==(const ::tokuly::federation::v1::BlockRemoteAccountResponse& a, const ::tokuly::federation::v1::BlockRemoteAccountResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::BlockRemoteAccountResponse& a, const ::tokuly::federation::v1::BlockRemoteAccountResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::FederationSettings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::FederationSettings& out);
inline bool operator==(const ::tokuly::federation::v1::FederationSettings& a, const ::tokuly::federation::v1::FederationSettings& b);
inline bool operator!=(const ::tokuly::federation::v1::FederationSettings& a, const ::tokuly::federation::v1::FederationSettings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::FollowRemoteAccountRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::FollowRemoteAccountRequest& out);
inline bool operator==(const ::tokuly::federation::v1::FollowRemoteAccountRequest& a, const ::tokuly::federation::v1::FollowRemoteAccountRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::FollowRemoteAccountRequest& a, const ::tokuly::federation::v1::FollowRemoteAccountRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::FollowRemoteAccountResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::FollowRemoteAccountResponse& out);
inline bool operator==(const ::tokuly::federation::v1::FollowRemoteAccountResponse& a, const ::tokuly::federation::v1::FollowRemoteAccountResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::FollowRemoteAccountResponse& a, const ::tokuly::federation::v1::FollowRemoteAccountResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::GetFederationSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::GetFederationSettingsRequest& out);
inline bool operator==(const ::tokuly::federation::v1::GetFederationSettingsRequest& a, const ::tokuly::federation::v1::GetFederationSettingsRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::GetFederationSettingsRequest& a, const ::tokuly::federation::v1::GetFederationSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::GetFederationSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::GetFederationSettingsResponse& out);
inline bool operator==(const ::tokuly::federation::v1::GetFederationSettingsResponse& a, const ::tokuly::federation::v1::GetFederationSettingsResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::GetFederationSettingsResponse& a, const ::tokuly::federation::v1::GetFederationSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::HideRemoteServerRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::HideRemoteServerRequest& out);
inline bool operator==(const ::tokuly::federation::v1::HideRemoteServerRequest& a, const ::tokuly::federation::v1::HideRemoteServerRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::HideRemoteServerRequest& a, const ::tokuly::federation::v1::HideRemoteServerRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::HideRemoteServerResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::HideRemoteServerResponse& out);
inline bool operator==(const ::tokuly::federation::v1::HideRemoteServerResponse& a, const ::tokuly::federation::v1::HideRemoteServerResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::HideRemoteServerResponse& a, const ::tokuly::federation::v1::HideRemoteServerResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::Instance& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::Instance& out);
inline bool operator==(const ::tokuly::federation::v1::Instance& a, const ::tokuly::federation::v1::Instance& b);
inline bool operator!=(const ::tokuly::federation::v1::Instance& a, const ::tokuly::federation::v1::Instance& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::InstanceAction& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::InstanceAction& out);
inline bool operator==(const ::tokuly::federation::v1::InstanceAction& a, const ::tokuly::federation::v1::InstanceAction& b);
inline bool operator!=(const ::tokuly::federation::v1::InstanceAction& a, const ::tokuly::federation::v1::InstanceAction& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListHiddenRemoteServersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListHiddenRemoteServersRequest& out);
inline bool operator==(const ::tokuly::federation::v1::ListHiddenRemoteServersRequest& a, const ::tokuly::federation::v1::ListHiddenRemoteServersRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::ListHiddenRemoteServersRequest& a, const ::tokuly::federation::v1::ListHiddenRemoteServersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListHiddenRemoteServersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListHiddenRemoteServersResponse& out);
inline bool operator==(const ::tokuly::federation::v1::ListHiddenRemoteServersResponse& a, const ::tokuly::federation::v1::ListHiddenRemoteServersResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::ListHiddenRemoteServersResponse& a, const ::tokuly::federation::v1::ListHiddenRemoteServersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListInstanceActionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListInstanceActionsRequest& out);
inline bool operator==(const ::tokuly::federation::v1::ListInstanceActionsRequest& a, const ::tokuly::federation::v1::ListInstanceActionsRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::ListInstanceActionsRequest& a, const ::tokuly::federation::v1::ListInstanceActionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListInstanceActionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListInstanceActionsResponse& out);
inline bool operator==(const ::tokuly::federation::v1::ListInstanceActionsResponse& a, const ::tokuly::federation::v1::ListInstanceActionsResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::ListInstanceActionsResponse& a, const ::tokuly::federation::v1::ListInstanceActionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListInstancesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListInstancesRequest& out);
inline bool operator==(const ::tokuly::federation::v1::ListInstancesRequest& a, const ::tokuly::federation::v1::ListInstancesRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::ListInstancesRequest& a, const ::tokuly::federation::v1::ListInstancesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListInstancesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListInstancesResponse& out);
inline bool operator==(const ::tokuly::federation::v1::ListInstancesResponse& a, const ::tokuly::federation::v1::ListInstancesResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::ListInstancesResponse& a, const ::tokuly::federation::v1::ListInstancesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListRemoteFollowersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListRemoteFollowersRequest& out);
inline bool operator==(const ::tokuly::federation::v1::ListRemoteFollowersRequest& a, const ::tokuly::federation::v1::ListRemoteFollowersRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::ListRemoteFollowersRequest& a, const ::tokuly::federation::v1::ListRemoteFollowersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListRemoteFollowersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListRemoteFollowersResponse& out);
inline bool operator==(const ::tokuly::federation::v1::ListRemoteFollowersResponse& a, const ::tokuly::federation::v1::ListRemoteFollowersResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::ListRemoteFollowersResponse& a, const ::tokuly::federation::v1::ListRemoteFollowersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListRemoteFollowingRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListRemoteFollowingRequest& out);
inline bool operator==(const ::tokuly::federation::v1::ListRemoteFollowingRequest& a, const ::tokuly::federation::v1::ListRemoteFollowingRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::ListRemoteFollowingRequest& a, const ::tokuly::federation::v1::ListRemoteFollowingRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListRemoteFollowingResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListRemoteFollowingResponse& out);
inline bool operator==(const ::tokuly::federation::v1::ListRemoteFollowingResponse& a, const ::tokuly::federation::v1::ListRemoteFollowingResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::ListRemoteFollowingResponse& a, const ::tokuly::federation::v1::ListRemoteFollowingResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::LookUpRemoteAccountRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::LookUpRemoteAccountRequest& out);
inline bool operator==(const ::tokuly::federation::v1::LookUpRemoteAccountRequest& a, const ::tokuly::federation::v1::LookUpRemoteAccountRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::LookUpRemoteAccountRequest& a, const ::tokuly::federation::v1::LookUpRemoteAccountRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::LookUpRemoteAccountResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::LookUpRemoteAccountResponse& out);
inline bool operator==(const ::tokuly::federation::v1::LookUpRemoteAccountResponse& a, const ::tokuly::federation::v1::LookUpRemoteAccountResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::LookUpRemoteAccountResponse& a, const ::tokuly::federation::v1::LookUpRemoteAccountResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RemoteAccount& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RemoteAccount& out);
inline bool operator==(const ::tokuly::federation::v1::RemoteAccount& a, const ::tokuly::federation::v1::RemoteAccount& b);
inline bool operator!=(const ::tokuly::federation::v1::RemoteAccount& a, const ::tokuly::federation::v1::RemoteAccount& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RemoteEmoji& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RemoteEmoji& out);
inline bool operator==(const ::tokuly::federation::v1::RemoteEmoji& a, const ::tokuly::federation::v1::RemoteEmoji& b);
inline bool operator!=(const ::tokuly::federation::v1::RemoteEmoji& a, const ::tokuly::federation::v1::RemoteEmoji& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RemoteFollower& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RemoteFollower& out);
inline bool operator==(const ::tokuly::federation::v1::RemoteFollower& a, const ::tokuly::federation::v1::RemoteFollower& b);
inline bool operator!=(const ::tokuly::federation::v1::RemoteFollower& a, const ::tokuly::federation::v1::RemoteFollower& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RemoteProfileField& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RemoteProfileField& out);
inline bool operator==(const ::tokuly::federation::v1::RemoteProfileField& a, const ::tokuly::federation::v1::RemoteProfileField& b);
inline bool operator!=(const ::tokuly::federation::v1::RemoteProfileField& a, const ::tokuly::federation::v1::RemoteProfileField& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RemoveRemoteFollowerRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RemoveRemoteFollowerRequest& out);
inline bool operator==(const ::tokuly::federation::v1::RemoveRemoteFollowerRequest& a, const ::tokuly::federation::v1::RemoveRemoteFollowerRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::RemoveRemoteFollowerRequest& a, const ::tokuly::federation::v1::RemoveRemoteFollowerRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RemoveRemoteFollowerResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RemoveRemoteFollowerResponse& out);
inline bool operator==(const ::tokuly::federation::v1::RemoveRemoteFollowerResponse& a, const ::tokuly::federation::v1::RemoveRemoteFollowerResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::RemoveRemoteFollowerResponse& a, const ::tokuly::federation::v1::RemoveRemoteFollowerResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RotateFederationKeyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RotateFederationKeyRequest& out);
inline bool operator==(const ::tokuly::federation::v1::RotateFederationKeyRequest& a, const ::tokuly::federation::v1::RotateFederationKeyRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::RotateFederationKeyRequest& a, const ::tokuly::federation::v1::RotateFederationKeyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RotateFederationKeyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RotateFederationKeyResponse& out);
inline bool operator==(const ::tokuly::federation::v1::RotateFederationKeyResponse& a, const ::tokuly::federation::v1::RotateFederationKeyResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::RotateFederationKeyResponse& a, const ::tokuly::federation::v1::RotateFederationKeyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::SetInstancePolicyRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::SetInstancePolicyRequest& out);
inline bool operator==(const ::tokuly::federation::v1::SetInstancePolicyRequest& a, const ::tokuly::federation::v1::SetInstancePolicyRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::SetInstancePolicyRequest& a, const ::tokuly::federation::v1::SetInstancePolicyRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::SetInstancePolicyResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::SetInstancePolicyResponse& out);
inline bool operator==(const ::tokuly::federation::v1::SetInstancePolicyResponse& a, const ::tokuly::federation::v1::SetInstancePolicyResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::SetInstancePolicyResponse& a, const ::tokuly::federation::v1::SetInstancePolicyResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UnblockRemoteAccountRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UnblockRemoteAccountRequest& out);
inline bool operator==(const ::tokuly::federation::v1::UnblockRemoteAccountRequest& a, const ::tokuly::federation::v1::UnblockRemoteAccountRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::UnblockRemoteAccountRequest& a, const ::tokuly::federation::v1::UnblockRemoteAccountRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UnblockRemoteAccountResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UnblockRemoteAccountResponse& out);
inline bool operator==(const ::tokuly::federation::v1::UnblockRemoteAccountResponse& a, const ::tokuly::federation::v1::UnblockRemoteAccountResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::UnblockRemoteAccountResponse& a, const ::tokuly::federation::v1::UnblockRemoteAccountResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UnfollowRemoteAccountRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UnfollowRemoteAccountRequest& out);
inline bool operator==(const ::tokuly::federation::v1::UnfollowRemoteAccountRequest& a, const ::tokuly::federation::v1::UnfollowRemoteAccountRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::UnfollowRemoteAccountRequest& a, const ::tokuly::federation::v1::UnfollowRemoteAccountRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UnfollowRemoteAccountResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UnfollowRemoteAccountResponse& out);
inline bool operator==(const ::tokuly::federation::v1::UnfollowRemoteAccountResponse& a, const ::tokuly::federation::v1::UnfollowRemoteAccountResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::UnfollowRemoteAccountResponse& a, const ::tokuly::federation::v1::UnfollowRemoteAccountResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UnhideRemoteServerRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UnhideRemoteServerRequest& out);
inline bool operator==(const ::tokuly::federation::v1::UnhideRemoteServerRequest& a, const ::tokuly::federation::v1::UnhideRemoteServerRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::UnhideRemoteServerRequest& a, const ::tokuly::federation::v1::UnhideRemoteServerRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UnhideRemoteServerResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UnhideRemoteServerResponse& out);
inline bool operator==(const ::tokuly::federation::v1::UnhideRemoteServerResponse& a, const ::tokuly::federation::v1::UnhideRemoteServerResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::UnhideRemoteServerResponse& a, const ::tokuly::federation::v1::UnhideRemoteServerResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UpdateFederationSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UpdateFederationSettingsRequest& out);
inline bool operator==(const ::tokuly::federation::v1::UpdateFederationSettingsRequest& a, const ::tokuly::federation::v1::UpdateFederationSettingsRequest& b);
inline bool operator!=(const ::tokuly::federation::v1::UpdateFederationSettingsRequest& a, const ::tokuly::federation::v1::UpdateFederationSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UpdateFederationSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UpdateFederationSettingsResponse& out);
inline bool operator==(const ::tokuly::federation::v1::UpdateFederationSettingsResponse& a, const ::tokuly::federation::v1::UpdateFederationSettingsResponse& b);
inline bool operator!=(const ::tokuly::federation::v1::UpdateFederationSettingsResponse& a, const ::tokuly::federation::v1::UpdateFederationSettingsResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::federation::v1::FederationUnavailableReason value) {
  switch (value) {
    case ::tokuly::federation::v1::FederationUnavailableReason::FEDERATION_UNAVAILABLE_REASON_UNSPECIFIED: return ::tokuly::Json("FEDERATION_UNAVAILABLE_REASON_UNSPECIFIED");
    case ::tokuly::federation::v1::FederationUnavailableReason::FEDERATION_UNAVAILABLE_REASON_SERVER: return ::tokuly::Json("FEDERATION_UNAVAILABLE_REASON_SERVER");
    case ::tokuly::federation::v1::FederationUnavailableReason::FEDERATION_UNAVAILABLE_REASON_MINOR: return ::tokuly::Json("FEDERATION_UNAVAILABLE_REASON_MINOR");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::FederationUnavailableReason& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "FEDERATION_UNAVAILABLE_REASON_UNSPECIFIED") { out = ::tokuly::federation::v1::FederationUnavailableReason::FEDERATION_UNAVAILABLE_REASON_UNSPECIFIED; return; }
    if (name == "FEDERATION_UNAVAILABLE_REASON_SERVER") { out = ::tokuly::federation::v1::FederationUnavailableReason::FEDERATION_UNAVAILABLE_REASON_SERVER; return; }
    if (name == "FEDERATION_UNAVAILABLE_REASON_MINOR") { out = ::tokuly::federation::v1::FederationUnavailableReason::FEDERATION_UNAVAILABLE_REASON_MINOR; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::federation::v1::FederationUnavailableReason>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::federation::v1::InstancePolicy value) {
  switch (value) {
    case ::tokuly::federation::v1::InstancePolicy::INSTANCE_POLICY_UNSPECIFIED: return ::tokuly::Json("INSTANCE_POLICY_UNSPECIFIED");
    case ::tokuly::federation::v1::InstancePolicy::INSTANCE_POLICY_SILENCE: return ::tokuly::Json("INSTANCE_POLICY_SILENCE");
    case ::tokuly::federation::v1::InstancePolicy::INSTANCE_POLICY_LIMIT: return ::tokuly::Json("INSTANCE_POLICY_LIMIT");
    case ::tokuly::federation::v1::InstancePolicy::INSTANCE_POLICY_SUSPEND: return ::tokuly::Json("INSTANCE_POLICY_SUSPEND");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::InstancePolicy& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "INSTANCE_POLICY_UNSPECIFIED") { out = ::tokuly::federation::v1::InstancePolicy::INSTANCE_POLICY_UNSPECIFIED; return; }
    if (name == "INSTANCE_POLICY_SILENCE") { out = ::tokuly::federation::v1::InstancePolicy::INSTANCE_POLICY_SILENCE; return; }
    if (name == "INSTANCE_POLICY_LIMIT") { out = ::tokuly::federation::v1::InstancePolicy::INSTANCE_POLICY_LIMIT; return; }
    if (name == "INSTANCE_POLICY_SUSPEND") { out = ::tokuly::federation::v1::InstancePolicy::INSTANCE_POLICY_SUSPEND; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::federation::v1::InstancePolicy>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::federation::v1::RemoteFollowState value) {
  switch (value) {
    case ::tokuly::federation::v1::RemoteFollowState::REMOTE_FOLLOW_STATE_UNSPECIFIED: return ::tokuly::Json("REMOTE_FOLLOW_STATE_UNSPECIFIED");
    case ::tokuly::federation::v1::RemoteFollowState::REMOTE_FOLLOW_STATE_PENDING: return ::tokuly::Json("REMOTE_FOLLOW_STATE_PENDING");
    case ::tokuly::federation::v1::RemoteFollowState::REMOTE_FOLLOW_STATE_FOLLOWING: return ::tokuly::Json("REMOTE_FOLLOW_STATE_FOLLOWING");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RemoteFollowState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "REMOTE_FOLLOW_STATE_UNSPECIFIED") { out = ::tokuly::federation::v1::RemoteFollowState::REMOTE_FOLLOW_STATE_UNSPECIFIED; return; }
    if (name == "REMOTE_FOLLOW_STATE_PENDING") { out = ::tokuly::federation::v1::RemoteFollowState::REMOTE_FOLLOW_STATE_PENDING; return; }
    if (name == "REMOTE_FOLLOW_STATE_FOLLOWING") { out = ::tokuly::federation::v1::RemoteFollowState::REMOTE_FOLLOW_STATE_FOLLOWING; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::federation::v1::RemoteFollowState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::BlockRemoteAccountRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.actor_url.empty()) obj["actorUrl"] = toJsonValue(value.actor_url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::BlockRemoteAccountRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("actorUrl")) fromJsonValue(json["actorUrl"], out.actor_url);
}
inline bool operator==(const ::tokuly::federation::v1::BlockRemoteAccountRequest& a, const ::tokuly::federation::v1::BlockRemoteAccountRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::BlockRemoteAccountRequest& a, const ::tokuly::federation::v1::BlockRemoteAccountRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::BlockRemoteAccountResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::BlockRemoteAccountResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::federation::v1::BlockRemoteAccountResponse& a, const ::tokuly::federation::v1::BlockRemoteAccountResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::BlockRemoteAccountResponse& a, const ::tokuly::federation::v1::BlockRemoteAccountResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::FederationSettings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  if (static_cast<int32_t>(value.unavailable_reason) != 0) obj["unavailableReason"] = toJsonValue(value.unavailable_reason);
  if (!value.address.empty()) obj["address"] = toJsonValue(value.address);
  if (!value.actor_url.empty()) obj["actorUrl"] = toJsonValue(value.actor_url);
  if (value.key_created_at.seconds != 0 || value.key_created_at.nanos != 0) obj["keyCreatedAt"] = toJsonValue(value.key_created_at);
  if (value.remote_follower_count != 0) obj["remoteFollowerCount"] = toJsonValue(value.remote_follower_count);
  if (value.remote_following_count != 0) obj["remoteFollowingCount"] = toJsonValue(value.remote_following_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::FederationSettings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
  if (json.contains("unavailableReason")) fromJsonValue(json["unavailableReason"], out.unavailable_reason);
  if (json.contains("address")) fromJsonValue(json["address"], out.address);
  if (json.contains("actorUrl")) fromJsonValue(json["actorUrl"], out.actor_url);
  if (json.contains("keyCreatedAt")) fromJsonValue(json["keyCreatedAt"], out.key_created_at);
  if (json.contains("remoteFollowerCount")) fromJsonValue(json["remoteFollowerCount"], out.remote_follower_count);
  if (json.contains("remoteFollowingCount")) fromJsonValue(json["remoteFollowingCount"], out.remote_following_count);
}
inline bool operator==(const ::tokuly::federation::v1::FederationSettings& a, const ::tokuly::federation::v1::FederationSettings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::FederationSettings& a, const ::tokuly::federation::v1::FederationSettings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::FollowRemoteAccountRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.actor_url.empty()) obj["actorUrl"] = toJsonValue(value.actor_url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::FollowRemoteAccountRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("actorUrl")) fromJsonValue(json["actorUrl"], out.actor_url);
}
inline bool operator==(const ::tokuly::federation::v1::FollowRemoteAccountRequest& a, const ::tokuly::federation::v1::FollowRemoteAccountRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::FollowRemoteAccountRequest& a, const ::tokuly::federation::v1::FollowRemoteAccountRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::FollowRemoteAccountResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.account) obj["account"] = toJsonValue(*value.account);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::FollowRemoteAccountResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("account")) fromJsonValue(json["account"], out.account);
}
inline bool operator==(const ::tokuly::federation::v1::FollowRemoteAccountResponse& a, const ::tokuly::federation::v1::FollowRemoteAccountResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::FollowRemoteAccountResponse& a, const ::tokuly::federation::v1::FollowRemoteAccountResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::GetFederationSettingsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::GetFederationSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::federation::v1::GetFederationSettingsRequest& a, const ::tokuly::federation::v1::GetFederationSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::GetFederationSettingsRequest& a, const ::tokuly::federation::v1::GetFederationSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::GetFederationSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::GetFederationSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::federation::v1::GetFederationSettingsResponse& a, const ::tokuly::federation::v1::GetFederationSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::GetFederationSettingsResponse& a, const ::tokuly::federation::v1::GetFederationSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::HideRemoteServerRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.host.empty()) obj["host"] = toJsonValue(value.host);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::HideRemoteServerRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("host")) fromJsonValue(json["host"], out.host);
}
inline bool operator==(const ::tokuly::federation::v1::HideRemoteServerRequest& a, const ::tokuly::federation::v1::HideRemoteServerRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::HideRemoteServerRequest& a, const ::tokuly::federation::v1::HideRemoteServerRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::HideRemoteServerResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::HideRemoteServerResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::federation::v1::HideRemoteServerResponse& a, const ::tokuly::federation::v1::HideRemoteServerResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::HideRemoteServerResponse& a, const ::tokuly::federation::v1::HideRemoteServerResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::Instance& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.host.empty()) obj["host"] = toJsonValue(value.host);
  if (static_cast<int32_t>(value.policy) != 0) obj["policy"] = toJsonValue(value.policy);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (value.first_seen_at.seconds != 0 || value.first_seen_at.nanos != 0) obj["firstSeenAt"] = toJsonValue(value.first_seen_at);
  if (value.last_seen_at.seconds != 0 || value.last_seen_at.nanos != 0) obj["lastSeenAt"] = toJsonValue(value.last_seen_at);
  if (value.policy_changed_at.seconds != 0 || value.policy_changed_at.nanos != 0) obj["policyChangedAt"] = toJsonValue(value.policy_changed_at);
  if (value.account_count != 0) obj["accountCount"] = toJsonValue(value.account_count);
  if (value.follower_count != 0) obj["followerCount"] = toJsonValue(value.follower_count);
  if (value.following_count != 0) obj["followingCount"] = toJsonValue(value.following_count);
  if (value.interaction_count != 0) obj["interactionCount"] = toJsonValue(value.interaction_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::Instance& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("host")) fromJsonValue(json["host"], out.host);
  if (json.contains("policy")) fromJsonValue(json["policy"], out.policy);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("firstSeenAt")) fromJsonValue(json["firstSeenAt"], out.first_seen_at);
  if (json.contains("lastSeenAt")) fromJsonValue(json["lastSeenAt"], out.last_seen_at);
  if (json.contains("policyChangedAt")) fromJsonValue(json["policyChangedAt"], out.policy_changed_at);
  if (json.contains("accountCount")) fromJsonValue(json["accountCount"], out.account_count);
  if (json.contains("followerCount")) fromJsonValue(json["followerCount"], out.follower_count);
  if (json.contains("followingCount")) fromJsonValue(json["followingCount"], out.following_count);
  if (json.contains("interactionCount")) fromJsonValue(json["interactionCount"], out.interaction_count);
}
inline bool operator==(const ::tokuly::federation::v1::Instance& a, const ::tokuly::federation::v1::Instance& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::Instance& a, const ::tokuly::federation::v1::Instance& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::InstanceAction& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.host.empty()) obj["host"] = toJsonValue(value.host);
  if (static_cast<int32_t>(value.policy_before) != 0) obj["policyBefore"] = toJsonValue(value.policy_before);
  if (static_cast<int32_t>(value.policy_after) != 0) obj["policyAfter"] = toJsonValue(value.policy_after);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  if (value.staff) obj["staff"] = toJsonValue(*value.staff);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::InstanceAction& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("host")) fromJsonValue(json["host"], out.host);
  if (json.contains("policyBefore")) fromJsonValue(json["policyBefore"], out.policy_before);
  if (json.contains("policyAfter")) fromJsonValue(json["policyAfter"], out.policy_after);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
  if (json.contains("staff")) fromJsonValue(json["staff"], out.staff);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::federation::v1::InstanceAction& a, const ::tokuly::federation::v1::InstanceAction& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::InstanceAction& a, const ::tokuly::federation::v1::InstanceAction& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListHiddenRemoteServersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListHiddenRemoteServersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::federation::v1::ListHiddenRemoteServersRequest& a, const ::tokuly::federation::v1::ListHiddenRemoteServersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::ListHiddenRemoteServersRequest& a, const ::tokuly::federation::v1::ListHiddenRemoteServersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListHiddenRemoteServersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.hosts.empty()) obj["hosts"] = toJsonValue(value.hosts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListHiddenRemoteServersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("hosts")) fromJsonValue(json["hosts"], out.hosts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::federation::v1::ListHiddenRemoteServersResponse& a, const ::tokuly::federation::v1::ListHiddenRemoteServersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::ListHiddenRemoteServersResponse& a, const ::tokuly::federation::v1::ListHiddenRemoteServersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListInstanceActionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.host.empty()) obj["host"] = toJsonValue(value.host);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListInstanceActionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("host")) fromJsonValue(json["host"], out.host);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::federation::v1::ListInstanceActionsRequest& a, const ::tokuly::federation::v1::ListInstanceActionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::ListInstanceActionsRequest& a, const ::tokuly::federation::v1::ListInstanceActionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListInstanceActionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.actions.empty()) obj["actions"] = toJsonValue(value.actions);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListInstanceActionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("actions")) fromJsonValue(json["actions"], out.actions);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::federation::v1::ListInstanceActionsResponse& a, const ::tokuly::federation::v1::ListInstanceActionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::ListInstanceActionsResponse& a, const ::tokuly::federation::v1::ListInstanceActionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListInstancesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.policy) obj["policy"] = toJsonValue(*value.policy);
  if (!value.query.empty()) obj["query"] = toJsonValue(value.query);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListInstancesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("policy")) fromJsonValue(json["policy"], out.policy);
  if (json.contains("query")) fromJsonValue(json["query"], out.query);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::federation::v1::ListInstancesRequest& a, const ::tokuly::federation::v1::ListInstancesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::ListInstancesRequest& a, const ::tokuly::federation::v1::ListInstancesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListInstancesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.instances.empty()) obj["instances"] = toJsonValue(value.instances);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListInstancesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("instances")) fromJsonValue(json["instances"], out.instances);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::federation::v1::ListInstancesResponse& a, const ::tokuly::federation::v1::ListInstancesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::ListInstancesResponse& a, const ::tokuly::federation::v1::ListInstancesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListRemoteFollowersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListRemoteFollowersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::federation::v1::ListRemoteFollowersRequest& a, const ::tokuly::federation::v1::ListRemoteFollowersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::ListRemoteFollowersRequest& a, const ::tokuly::federation::v1::ListRemoteFollowersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListRemoteFollowersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.followers.empty()) obj["followers"] = toJsonValue(value.followers);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListRemoteFollowersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("followers")) fromJsonValue(json["followers"], out.followers);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::federation::v1::ListRemoteFollowersResponse& a, const ::tokuly::federation::v1::ListRemoteFollowersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::ListRemoteFollowersResponse& a, const ::tokuly::federation::v1::ListRemoteFollowersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListRemoteFollowingRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListRemoteFollowingRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::federation::v1::ListRemoteFollowingRequest& a, const ::tokuly::federation::v1::ListRemoteFollowingRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::ListRemoteFollowingRequest& a, const ::tokuly::federation::v1::ListRemoteFollowingRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::ListRemoteFollowingResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.accounts.empty()) obj["accounts"] = toJsonValue(value.accounts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::ListRemoteFollowingResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("accounts")) fromJsonValue(json["accounts"], out.accounts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::federation::v1::ListRemoteFollowingResponse& a, const ::tokuly::federation::v1::ListRemoteFollowingResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::ListRemoteFollowingResponse& a, const ::tokuly::federation::v1::ListRemoteFollowingResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::LookUpRemoteAccountRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.address.empty()) obj["address"] = toJsonValue(value.address);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::LookUpRemoteAccountRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("address")) fromJsonValue(json["address"], out.address);
}
inline bool operator==(const ::tokuly::federation::v1::LookUpRemoteAccountRequest& a, const ::tokuly::federation::v1::LookUpRemoteAccountRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::LookUpRemoteAccountRequest& a, const ::tokuly::federation::v1::LookUpRemoteAccountRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::LookUpRemoteAccountResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.account) obj["account"] = toJsonValue(*value.account);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::LookUpRemoteAccountResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("account")) fromJsonValue(json["account"], out.account);
}
inline bool operator==(const ::tokuly::federation::v1::LookUpRemoteAccountResponse& a, const ::tokuly::federation::v1::LookUpRemoteAccountResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::LookUpRemoteAccountResponse& a, const ::tokuly::federation::v1::LookUpRemoteAccountResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RemoteAccount& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.actor_url.empty()) obj["actorUrl"] = toJsonValue(value.actor_url);
  if (!value.address.empty()) obj["address"] = toJsonValue(value.address);
  if (!value.display_name.empty()) obj["displayName"] = toJsonValue(value.display_name);
  if (!value.summary.empty()) obj["summary"] = toJsonValue(value.summary);
  if (!value.profile_url.empty()) obj["profileUrl"] = toJsonValue(value.profile_url);
  if (value.bot != 0) obj["bot"] = toJsonValue(value.bot);
  if (static_cast<int32_t>(value.follow_state) != 0) obj["followState"] = toJsonValue(value.follow_state);
  if (value.blocked != 0) obj["blocked"] = toJsonValue(value.blocked);
  if (value.server_hidden != 0) obj["serverHidden"] = toJsonValue(value.server_hidden);
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.avatar) obj["avatar"] = toJsonValue(*value.avatar);
  if (value.header) obj["header"] = toJsonValue(*value.header);
  if (!value.fields.empty()) obj["fields"] = toJsonValue(value.fields);
  if (!value.emojis.empty()) obj["emojis"] = toJsonValue(value.emojis);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RemoteAccount& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("actorUrl")) fromJsonValue(json["actorUrl"], out.actor_url);
  if (json.contains("address")) fromJsonValue(json["address"], out.address);
  if (json.contains("displayName")) fromJsonValue(json["displayName"], out.display_name);
  if (json.contains("summary")) fromJsonValue(json["summary"], out.summary);
  if (json.contains("profileUrl")) fromJsonValue(json["profileUrl"], out.profile_url);
  if (json.contains("bot")) fromJsonValue(json["bot"], out.bot);
  if (json.contains("followState")) fromJsonValue(json["followState"], out.follow_state);
  if (json.contains("blocked")) fromJsonValue(json["blocked"], out.blocked);
  if (json.contains("serverHidden")) fromJsonValue(json["serverHidden"], out.server_hidden);
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("avatar")) fromJsonValue(json["avatar"], out.avatar);
  if (json.contains("header")) fromJsonValue(json["header"], out.header);
  if (json.contains("fields")) fromJsonValue(json["fields"], out.fields);
  if (json.contains("emojis")) fromJsonValue(json["emojis"], out.emojis);
}
inline bool operator==(const ::tokuly::federation::v1::RemoteAccount& a, const ::tokuly::federation::v1::RemoteAccount& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::RemoteAccount& a, const ::tokuly::federation::v1::RemoteAccount& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RemoteEmoji& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RemoteEmoji& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
}
inline bool operator==(const ::tokuly::federation::v1::RemoteEmoji& a, const ::tokuly::federation::v1::RemoteEmoji& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::RemoteEmoji& a, const ::tokuly::federation::v1::RemoteEmoji& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RemoteFollower& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.actor_url.empty()) obj["actorUrl"] = toJsonValue(value.actor_url);
  if (!value.address.empty()) obj["address"] = toJsonValue(value.address);
  if (!value.display_name.empty()) obj["displayName"] = toJsonValue(value.display_name);
  if (!value.profile_url.empty()) obj["profileUrl"] = toJsonValue(value.profile_url);
  if (value.followed_at.seconds != 0 || value.followed_at.nanos != 0) obj["followedAt"] = toJsonValue(value.followed_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RemoteFollower& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("actorUrl")) fromJsonValue(json["actorUrl"], out.actor_url);
  if (json.contains("address")) fromJsonValue(json["address"], out.address);
  if (json.contains("displayName")) fromJsonValue(json["displayName"], out.display_name);
  if (json.contains("profileUrl")) fromJsonValue(json["profileUrl"], out.profile_url);
  if (json.contains("followedAt")) fromJsonValue(json["followedAt"], out.followed_at);
}
inline bool operator==(const ::tokuly::federation::v1::RemoteFollower& a, const ::tokuly::federation::v1::RemoteFollower& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::RemoteFollower& a, const ::tokuly::federation::v1::RemoteFollower& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RemoteProfileField& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.name.empty()) obj["name"] = toJsonValue(value.name);
  if (!value.value.empty()) obj["value"] = toJsonValue(value.value);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RemoteProfileField& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("name")) fromJsonValue(json["name"], out.name);
  if (json.contains("value")) fromJsonValue(json["value"], out.value);
}
inline bool operator==(const ::tokuly::federation::v1::RemoteProfileField& a, const ::tokuly::federation::v1::RemoteProfileField& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::RemoteProfileField& a, const ::tokuly::federation::v1::RemoteProfileField& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RemoveRemoteFollowerRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.follower_id.empty()) obj["followerId"] = toJsonValue(value.follower_id);
  if (value.block != 0) obj["block"] = toJsonValue(value.block);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RemoveRemoteFollowerRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("followerId")) fromJsonValue(json["followerId"], out.follower_id);
  if (json.contains("block")) fromJsonValue(json["block"], out.block);
}
inline bool operator==(const ::tokuly::federation::v1::RemoveRemoteFollowerRequest& a, const ::tokuly::federation::v1::RemoveRemoteFollowerRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::RemoveRemoteFollowerRequest& a, const ::tokuly::federation::v1::RemoveRemoteFollowerRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RemoveRemoteFollowerResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RemoveRemoteFollowerResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::federation::v1::RemoveRemoteFollowerResponse& a, const ::tokuly::federation::v1::RemoveRemoteFollowerResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::RemoveRemoteFollowerResponse& a, const ::tokuly::federation::v1::RemoveRemoteFollowerResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RotateFederationKeyRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RotateFederationKeyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::federation::v1::RotateFederationKeyRequest& a, const ::tokuly::federation::v1::RotateFederationKeyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::RotateFederationKeyRequest& a, const ::tokuly::federation::v1::RotateFederationKeyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::RotateFederationKeyResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::RotateFederationKeyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::federation::v1::RotateFederationKeyResponse& a, const ::tokuly::federation::v1::RotateFederationKeyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::RotateFederationKeyResponse& a, const ::tokuly::federation::v1::RotateFederationKeyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::SetInstancePolicyRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.host.empty()) obj["host"] = toJsonValue(value.host);
  if (static_cast<int32_t>(value.policy) != 0) obj["policy"] = toJsonValue(value.policy);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::SetInstancePolicyRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("host")) fromJsonValue(json["host"], out.host);
  if (json.contains("policy")) fromJsonValue(json["policy"], out.policy);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::federation::v1::SetInstancePolicyRequest& a, const ::tokuly::federation::v1::SetInstancePolicyRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::SetInstancePolicyRequest& a, const ::tokuly::federation::v1::SetInstancePolicyRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::SetInstancePolicyResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::SetInstancePolicyResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::federation::v1::SetInstancePolicyResponse& a, const ::tokuly::federation::v1::SetInstancePolicyResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::SetInstancePolicyResponse& a, const ::tokuly::federation::v1::SetInstancePolicyResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UnblockRemoteAccountRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.actor_url.empty()) obj["actorUrl"] = toJsonValue(value.actor_url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UnblockRemoteAccountRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("actorUrl")) fromJsonValue(json["actorUrl"], out.actor_url);
}
inline bool operator==(const ::tokuly::federation::v1::UnblockRemoteAccountRequest& a, const ::tokuly::federation::v1::UnblockRemoteAccountRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::UnblockRemoteAccountRequest& a, const ::tokuly::federation::v1::UnblockRemoteAccountRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UnblockRemoteAccountResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UnblockRemoteAccountResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::federation::v1::UnblockRemoteAccountResponse& a, const ::tokuly::federation::v1::UnblockRemoteAccountResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::UnblockRemoteAccountResponse& a, const ::tokuly::federation::v1::UnblockRemoteAccountResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UnfollowRemoteAccountRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.actor_url.empty()) obj["actorUrl"] = toJsonValue(value.actor_url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UnfollowRemoteAccountRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("actorUrl")) fromJsonValue(json["actorUrl"], out.actor_url);
}
inline bool operator==(const ::tokuly::federation::v1::UnfollowRemoteAccountRequest& a, const ::tokuly::federation::v1::UnfollowRemoteAccountRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::UnfollowRemoteAccountRequest& a, const ::tokuly::federation::v1::UnfollowRemoteAccountRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UnfollowRemoteAccountResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UnfollowRemoteAccountResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::federation::v1::UnfollowRemoteAccountResponse& a, const ::tokuly::federation::v1::UnfollowRemoteAccountResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::UnfollowRemoteAccountResponse& a, const ::tokuly::federation::v1::UnfollowRemoteAccountResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UnhideRemoteServerRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.host.empty()) obj["host"] = toJsonValue(value.host);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UnhideRemoteServerRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("host")) fromJsonValue(json["host"], out.host);
}
inline bool operator==(const ::tokuly::federation::v1::UnhideRemoteServerRequest& a, const ::tokuly::federation::v1::UnhideRemoteServerRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::UnhideRemoteServerRequest& a, const ::tokuly::federation::v1::UnhideRemoteServerRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UnhideRemoteServerResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UnhideRemoteServerResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::federation::v1::UnhideRemoteServerResponse& a, const ::tokuly::federation::v1::UnhideRemoteServerResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::UnhideRemoteServerResponse& a, const ::tokuly::federation::v1::UnhideRemoteServerResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UpdateFederationSettingsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UpdateFederationSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
}
inline bool operator==(const ::tokuly::federation::v1::UpdateFederationSettingsRequest& a, const ::tokuly::federation::v1::UpdateFederationSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::UpdateFederationSettingsRequest& a, const ::tokuly::federation::v1::UpdateFederationSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::federation::v1::UpdateFederationSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::federation::v1::UpdateFederationSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::federation::v1::UpdateFederationSettingsResponse& a, const ::tokuly::federation::v1::UpdateFederationSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::federation::v1::UpdateFederationSettingsResponse& a, const ::tokuly::federation::v1::UpdateFederationSettingsResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace federation
}  // namespace tokuly

