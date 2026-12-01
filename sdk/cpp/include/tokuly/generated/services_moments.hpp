// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/moments/v1/moments.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_moments.hpp"

namespace tokuly {
namespace moments {
namespace v1 {
// tokuly.moments.v1.MomentAdminService — 2 RPCs.
class MomentAdminServiceClient {
 public:
  explicit MomentAdminServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.moments.v1.MomentAdminService"; }

  ::tokuly::moments::v1::ListPromptRegionsResponse listPromptRegions(const ::tokuly::moments::v1::ListPromptRegionsRequest& request) {
    return client_.call<::tokuly::moments::v1::ListPromptRegionsRequest, ::tokuly::moments::v1::ListPromptRegionsResponse>("/tokuly.moments.v1.MomentAdminService/ListPromptRegions", request);
  }
  ::tokuly::moments::v1::SendPromptNowResponse sendPromptNow(const ::tokuly::moments::v1::SendPromptNowRequest& request) {
    return client_.call<::tokuly::moments::v1::SendPromptNowRequest, ::tokuly::moments::v1::SendPromptNowResponse>("/tokuly.moments.v1.MomentAdminService/SendPromptNow", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace moments
}  // namespace tokuly

namespace tokuly {
namespace moments {
namespace v1 {
// tokuly.moments.v1.MomentReactionService — 6 RPCs.
class MomentReactionServiceClient {
 public:
  explicit MomentReactionServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.moments.v1.MomentReactionService"; }

  ::tokuly::moments::v1::ReactResponse react(const ::tokuly::moments::v1::ReactRequest& request) {
    return client_.call<::tokuly::moments::v1::ReactRequest, ::tokuly::moments::v1::ReactResponse>("/tokuly.moments.v1.MomentReactionService/React", request);
  }
  ::tokuly::moments::v1::RemoveReactionResponse removeReaction(const ::tokuly::moments::v1::RemoveReactionRequest& request) {
    return client_.call<::tokuly::moments::v1::RemoveReactionRequest, ::tokuly::moments::v1::RemoveReactionResponse>("/tokuly.moments.v1.MomentReactionService/RemoveReaction", request);
  }
  ::tokuly::moments::v1::ListReactionsResponse listReactions(const ::tokuly::moments::v1::ListReactionsRequest& request) {
    return client_.call<::tokuly::moments::v1::ListReactionsRequest, ::tokuly::moments::v1::ListReactionsResponse>("/tokuly.moments.v1.MomentReactionService/ListReactions", request);
  }
  ::tokuly::moments::v1::ListRealmojisResponse listRealmojis(const ::tokuly::moments::v1::ListRealmojisRequest& request) {
    return client_.call<::tokuly::moments::v1::ListRealmojisRequest, ::tokuly::moments::v1::ListRealmojisResponse>("/tokuly.moments.v1.MomentReactionService/ListRealmojis", request);
  }
  ::tokuly::moments::v1::SetRealmojiResponse setRealmoji(const ::tokuly::moments::v1::SetRealmojiRequest& request) {
    return client_.call<::tokuly::moments::v1::SetRealmojiRequest, ::tokuly::moments::v1::SetRealmojiResponse>("/tokuly.moments.v1.MomentReactionService/SetRealmoji", request);
  }
  ::tokuly::moments::v1::DeleteRealmojiResponse deleteRealmoji(const ::tokuly::moments::v1::DeleteRealmojiRequest& request) {
    return client_.call<::tokuly::moments::v1::DeleteRealmojiRequest, ::tokuly::moments::v1::DeleteRealmojiResponse>("/tokuly.moments.v1.MomentReactionService/DeleteRealmoji", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace moments
}  // namespace tokuly

namespace tokuly {
namespace moments {
namespace v1 {
// tokuly.moments.v1.MomentService — 9 RPCs.
class MomentServiceClient {
 public:
  explicit MomentServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.moments.v1.MomentService"; }

  ::tokuly::moments::v1::GetTodayResponse getToday(const ::tokuly::moments::v1::GetTodayRequest& request) {
    return client_.call<::tokuly::moments::v1::GetTodayRequest, ::tokuly::moments::v1::GetTodayResponse>("/tokuly.moments.v1.MomentService/GetToday", request);
  }
  ::tokuly::moments::v1::PostMomentResponse postMoment(const ::tokuly::moments::v1::PostMomentRequest& request) {
    return client_.call<::tokuly::moments::v1::PostMomentRequest, ::tokuly::moments::v1::PostMomentResponse>("/tokuly.moments.v1.MomentService/PostMoment", request);
  }
  ::tokuly::moments::v1::DeleteMomentResponse deleteMoment(const ::tokuly::moments::v1::DeleteMomentRequest& request) {
    return client_.call<::tokuly::moments::v1::DeleteMomentRequest, ::tokuly::moments::v1::DeleteMomentResponse>("/tokuly.moments.v1.MomentService/DeleteMoment", request);
  }
  ::tokuly::moments::v1::GetMomentResponse getMoment(const ::tokuly::moments::v1::GetMomentRequest& request) {
    return client_.call<::tokuly::moments::v1::GetMomentRequest, ::tokuly::moments::v1::GetMomentResponse>("/tokuly.moments.v1.MomentService/GetMoment", request);
  }
  ::tokuly::moments::v1::ListFriendMomentsResponse listFriendMoments(const ::tokuly::moments::v1::ListFriendMomentsRequest& request) {
    return client_.call<::tokuly::moments::v1::ListFriendMomentsRequest, ::tokuly::moments::v1::ListFriendMomentsResponse>("/tokuly.moments.v1.MomentService/ListFriendMoments", request);
  }
  ::tokuly::moments::v1::ListMapMomentsResponse listMapMoments(const ::tokuly::moments::v1::ListMapMomentsRequest& request) {
    return client_.call<::tokuly::moments::v1::ListMapMomentsRequest, ::tokuly::moments::v1::ListMapMomentsResponse>("/tokuly.moments.v1.MomentService/ListMapMoments", request);
  }
  ::tokuly::moments::v1::GetCalendarResponse getCalendar(const ::tokuly::moments::v1::GetCalendarRequest& request) {
    return client_.call<::tokuly::moments::v1::GetCalendarRequest, ::tokuly::moments::v1::GetCalendarResponse>("/tokuly.moments.v1.MomentService/GetCalendar", request);
  }
  ::tokuly::moments::v1::GetMomentSettingsResponse getMomentSettings(const ::tokuly::moments::v1::GetMomentSettingsRequest& request) {
    return client_.call<::tokuly::moments::v1::GetMomentSettingsRequest, ::tokuly::moments::v1::GetMomentSettingsResponse>("/tokuly.moments.v1.MomentService/GetMomentSettings", request);
  }
  ::tokuly::moments::v1::UpdateMomentSettingsResponse updateMomentSettings(const ::tokuly::moments::v1::UpdateMomentSettingsRequest& request) {
    return client_.call<::tokuly::moments::v1::UpdateMomentSettingsRequest, ::tokuly::moments::v1::UpdateMomentSettingsResponse>("/tokuly.moments.v1.MomentService/UpdateMomentSettings", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace moments
}  // namespace tokuly

