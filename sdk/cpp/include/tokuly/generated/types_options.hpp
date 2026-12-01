// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/common/v1/options.proto), generator cpp-generate/1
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

namespace tokuly {
namespace common {
namespace v1 {
struct RuleReason;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
struct RuleReason {
  std::string rule{};
  std::string reason{};
};

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::RuleReason& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::RuleReason& out);
inline bool operator==(const ::tokuly::common::v1::RuleReason& a, const ::tokuly::common::v1::RuleReason& b);
inline bool operator!=(const ::tokuly::common::v1::RuleReason& a, const ::tokuly::common::v1::RuleReason& b);

inline ::tokuly::Json toJsonValue(const ::tokuly::common::v1::RuleReason& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.rule.empty()) obj["rule"] = toJsonValue(value.rule);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::common::v1::RuleReason& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("rule")) fromJsonValue(json["rule"], out.rule);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::common::v1::RuleReason& a, const ::tokuly::common::v1::RuleReason& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::common::v1::RuleReason& a, const ::tokuly::common::v1::RuleReason& b) { return !(a == b); }

}  // namespace v1
}  // namespace common
}  // namespace tokuly

