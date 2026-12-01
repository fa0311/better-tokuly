// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/realtime/v1/realtime.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_realtime.hpp"

namespace tokuly {
namespace realtime {
namespace v1 {
// tokuly.realtime.v1.RealtimeService — 1 RPCs.
class RealtimeServiceClient {
 public:
  explicit RealtimeServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.realtime.v1.RealtimeService"; }

  ::tokuly::realtime::v1::GetEndpointsResponse getEndpoints(const ::tokuly::realtime::v1::GetEndpointsRequest& request) {
    return client_.call<::tokuly::realtime::v1::GetEndpointsRequest, ::tokuly::realtime::v1::GetEndpointsResponse>("/tokuly.realtime.v1.RealtimeService/GetEndpoints", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace realtime
}  // namespace tokuly

