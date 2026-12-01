// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/realtime/v1/realtime.proto), generator cpp-generate/1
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
namespace realtime {
namespace v1 {
struct Ack;
struct AppState;
struct ClientFrame;
struct ConversationPresence;
struct Error;
struct Event;
struct GetEndpointsRequest;
struct GetEndpointsResponse;
struct Hello;
struct Ping;
struct Pong;
struct PresenceEvent;
struct ServerFrame;
struct Subscribe;
struct TopicStats;
struct Typing;
struct Unsubscribe;
struct Unsubscribed;
struct Welcome;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
struct Ack {
};

struct AppState {
  bool foreground{};
};

struct ClientFrame {
  uint64_t id{};
  struct Oneof_body_hello { std::unique_ptr<::tokuly::realtime::v1::Hello> value; };
  struct Oneof_body_ping { std::unique_ptr<::tokuly::realtime::v1::Ping> value; };
  struct Oneof_body_location { ::tokuly::Bytes value; };
  struct Oneof_body_subscribe { std::unique_ptr<::tokuly::realtime::v1::Subscribe> value; };
  struct Oneof_body_unsubscribe { std::unique_ptr<::tokuly::realtime::v1::Unsubscribe> value; };
  struct Oneof_body_app_state { std::unique_ptr<::tokuly::realtime::v1::AppState> value; };
  struct Oneof_body_typing { std::unique_ptr<::tokuly::realtime::v1::Typing> value; };
  struct Oneof_body_conversation_presence { std::unique_ptr<::tokuly::realtime::v1::ConversationPresence> value; };
  enum class BodyCase { kNone = 0, kHello, kPing, kLocation, kSubscribe, kUnsubscribe, kAppState, kTyping, kConversationPresence };
  std::variant<std::monostate, Oneof_body_hello, Oneof_body_ping, Oneof_body_location, Oneof_body_subscribe, Oneof_body_unsubscribe, Oneof_body_app_state, Oneof_body_typing, Oneof_body_conversation_presence> body;
  BodyCase body_case() const {
    if (std::holds_alternative<Oneof_body_hello>(body)) return BodyCase::kHello;
    if (std::holds_alternative<Oneof_body_ping>(body)) return BodyCase::kPing;
    if (std::holds_alternative<Oneof_body_location>(body)) return BodyCase::kLocation;
    if (std::holds_alternative<Oneof_body_subscribe>(body)) return BodyCase::kSubscribe;
    if (std::holds_alternative<Oneof_body_unsubscribe>(body)) return BodyCase::kUnsubscribe;
    if (std::holds_alternative<Oneof_body_app_state>(body)) return BodyCase::kAppState;
    if (std::holds_alternative<Oneof_body_typing>(body)) return BodyCase::kTyping;
    if (std::holds_alternative<Oneof_body_conversation_presence>(body)) return BodyCase::kConversationPresence;
    return BodyCase::kNone;
  }
};

struct ConversationPresence {
  std::string conversation_id{};
  bool present{};
};

struct Error {
  std::string code{};
  std::string message{};
  bool fatal{};
};

struct Event {
  std::string type{};
  ::tokuly::Bytes payload;
};

struct GetEndpointsRequest {
};

struct GetEndpointsResponse {
  std::string webtransport_url{};
  std::vector<::tokuly::Bytes> webtransport_cert_hashes;
  std::string websocket_url{};
};

struct Hello {
  std::string access_token{};
  ::tokuly::common::v1::Platform platform{};
  std::string app_version{};
  std::string device_id{};
  bool foreground{};
  std::vector<std::string> topics;
};

struct Ping {
  uint64_t nonce{};
};

struct Pong {
  uint64_t nonce{};
  ::tokuly::Timestamp server_time{};
};

struct PresenceEvent {
  std::string user_id{};
  bool online{};
  ::tokuly::Timestamp last_seen_at{};
};

struct ServerFrame {
  uint64_t reply_to{};
  std::string topic{};
  struct Oneof_body_welcome { std::unique_ptr<::tokuly::realtime::v1::Welcome> value; };
  struct Oneof_body_pong { std::unique_ptr<::tokuly::realtime::v1::Pong> value; };
  struct Oneof_body_ack { std::unique_ptr<::tokuly::realtime::v1::Ack> value; };
  struct Oneof_body_error { std::unique_ptr<::tokuly::realtime::v1::Error> value; };
  struct Oneof_body_presence { std::unique_ptr<::tokuly::realtime::v1::PresenceEvent> value; };
  struct Oneof_body_topic_stats { std::unique_ptr<::tokuly::realtime::v1::TopicStats> value; };
  struct Oneof_body_event { std::unique_ptr<::tokuly::realtime::v1::Event> value; };
  struct Oneof_body_unsubscribed { std::unique_ptr<::tokuly::realtime::v1::Unsubscribed> value; };
  enum class BodyCase { kNone = 0, kWelcome, kPong, kAck, kError, kPresence, kTopicStats, kEvent, kUnsubscribed };
  std::variant<std::monostate, Oneof_body_welcome, Oneof_body_pong, Oneof_body_ack, Oneof_body_error, Oneof_body_presence, Oneof_body_topic_stats, Oneof_body_event, Oneof_body_unsubscribed> body;
  BodyCase body_case() const {
    if (std::holds_alternative<Oneof_body_welcome>(body)) return BodyCase::kWelcome;
    if (std::holds_alternative<Oneof_body_pong>(body)) return BodyCase::kPong;
    if (std::holds_alternative<Oneof_body_ack>(body)) return BodyCase::kAck;
    if (std::holds_alternative<Oneof_body_error>(body)) return BodyCase::kError;
    if (std::holds_alternative<Oneof_body_presence>(body)) return BodyCase::kPresence;
    if (std::holds_alternative<Oneof_body_topic_stats>(body)) return BodyCase::kTopicStats;
    if (std::holds_alternative<Oneof_body_event>(body)) return BodyCase::kEvent;
    if (std::holds_alternative<Oneof_body_unsubscribed>(body)) return BodyCase::kUnsubscribed;
    return BodyCase::kNone;
  }
};

struct Subscribe {
  std::vector<std::string> topics;
};

struct TopicStats {
  int64_t subscriber_count{};
};

struct Typing {
  std::string conversation_id{};
  bool typing{};
};

struct Unsubscribe {
  std::vector<std::string> topics;
};

struct Unsubscribed {
  std::string topic{};
  std::string reason{};
};

struct Welcome {
  std::string connection_id{};
  std::string user_id{};
  ::tokuly::Timestamp server_time{};
  int32_t ping_interval_seconds{};
  std::string transport{};
  int32_t moving_interval_seconds{};
  int32_t stationary_interval_seconds{};
  uint32_t protocol_version{};
};

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Ack& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Ack& out);
inline bool operator==(const ::tokuly::realtime::v1::Ack& a, const ::tokuly::realtime::v1::Ack& b);
inline bool operator!=(const ::tokuly::realtime::v1::Ack& a, const ::tokuly::realtime::v1::Ack& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::AppState& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::AppState& out);
inline bool operator==(const ::tokuly::realtime::v1::AppState& a, const ::tokuly::realtime::v1::AppState& b);
inline bool operator!=(const ::tokuly::realtime::v1::AppState& a, const ::tokuly::realtime::v1::AppState& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::ClientFrame& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::ClientFrame& out);
inline bool operator==(const ::tokuly::realtime::v1::ClientFrame& a, const ::tokuly::realtime::v1::ClientFrame& b);
inline bool operator!=(const ::tokuly::realtime::v1::ClientFrame& a, const ::tokuly::realtime::v1::ClientFrame& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::ConversationPresence& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::ConversationPresence& out);
inline bool operator==(const ::tokuly::realtime::v1::ConversationPresence& a, const ::tokuly::realtime::v1::ConversationPresence& b);
inline bool operator!=(const ::tokuly::realtime::v1::ConversationPresence& a, const ::tokuly::realtime::v1::ConversationPresence& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Error& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Error& out);
inline bool operator==(const ::tokuly::realtime::v1::Error& a, const ::tokuly::realtime::v1::Error& b);
inline bool operator!=(const ::tokuly::realtime::v1::Error& a, const ::tokuly::realtime::v1::Error& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Event& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Event& out);
inline bool operator==(const ::tokuly::realtime::v1::Event& a, const ::tokuly::realtime::v1::Event& b);
inline bool operator!=(const ::tokuly::realtime::v1::Event& a, const ::tokuly::realtime::v1::Event& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::GetEndpointsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::GetEndpointsRequest& out);
inline bool operator==(const ::tokuly::realtime::v1::GetEndpointsRequest& a, const ::tokuly::realtime::v1::GetEndpointsRequest& b);
inline bool operator!=(const ::tokuly::realtime::v1::GetEndpointsRequest& a, const ::tokuly::realtime::v1::GetEndpointsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::GetEndpointsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::GetEndpointsResponse& out);
inline bool operator==(const ::tokuly::realtime::v1::GetEndpointsResponse& a, const ::tokuly::realtime::v1::GetEndpointsResponse& b);
inline bool operator!=(const ::tokuly::realtime::v1::GetEndpointsResponse& a, const ::tokuly::realtime::v1::GetEndpointsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Hello& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Hello& out);
inline bool operator==(const ::tokuly::realtime::v1::Hello& a, const ::tokuly::realtime::v1::Hello& b);
inline bool operator!=(const ::tokuly::realtime::v1::Hello& a, const ::tokuly::realtime::v1::Hello& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Ping& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Ping& out);
inline bool operator==(const ::tokuly::realtime::v1::Ping& a, const ::tokuly::realtime::v1::Ping& b);
inline bool operator!=(const ::tokuly::realtime::v1::Ping& a, const ::tokuly::realtime::v1::Ping& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Pong& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Pong& out);
inline bool operator==(const ::tokuly::realtime::v1::Pong& a, const ::tokuly::realtime::v1::Pong& b);
inline bool operator!=(const ::tokuly::realtime::v1::Pong& a, const ::tokuly::realtime::v1::Pong& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::PresenceEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::PresenceEvent& out);
inline bool operator==(const ::tokuly::realtime::v1::PresenceEvent& a, const ::tokuly::realtime::v1::PresenceEvent& b);
inline bool operator!=(const ::tokuly::realtime::v1::PresenceEvent& a, const ::tokuly::realtime::v1::PresenceEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::ServerFrame& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::ServerFrame& out);
inline bool operator==(const ::tokuly::realtime::v1::ServerFrame& a, const ::tokuly::realtime::v1::ServerFrame& b);
inline bool operator!=(const ::tokuly::realtime::v1::ServerFrame& a, const ::tokuly::realtime::v1::ServerFrame& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Subscribe& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Subscribe& out);
inline bool operator==(const ::tokuly::realtime::v1::Subscribe& a, const ::tokuly::realtime::v1::Subscribe& b);
inline bool operator!=(const ::tokuly::realtime::v1::Subscribe& a, const ::tokuly::realtime::v1::Subscribe& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::TopicStats& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::TopicStats& out);
inline bool operator==(const ::tokuly::realtime::v1::TopicStats& a, const ::tokuly::realtime::v1::TopicStats& b);
inline bool operator!=(const ::tokuly::realtime::v1::TopicStats& a, const ::tokuly::realtime::v1::TopicStats& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Typing& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Typing& out);
inline bool operator==(const ::tokuly::realtime::v1::Typing& a, const ::tokuly::realtime::v1::Typing& b);
inline bool operator!=(const ::tokuly::realtime::v1::Typing& a, const ::tokuly::realtime::v1::Typing& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Unsubscribe& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Unsubscribe& out);
inline bool operator==(const ::tokuly::realtime::v1::Unsubscribe& a, const ::tokuly::realtime::v1::Unsubscribe& b);
inline bool operator!=(const ::tokuly::realtime::v1::Unsubscribe& a, const ::tokuly::realtime::v1::Unsubscribe& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Unsubscribed& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Unsubscribed& out);
inline bool operator==(const ::tokuly::realtime::v1::Unsubscribed& a, const ::tokuly::realtime::v1::Unsubscribed& b);
inline bool operator!=(const ::tokuly::realtime::v1::Unsubscribed& a, const ::tokuly::realtime::v1::Unsubscribed& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Welcome& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Welcome& out);
inline bool operator==(const ::tokuly::realtime::v1::Welcome& a, const ::tokuly::realtime::v1::Welcome& b);
inline bool operator!=(const ::tokuly::realtime::v1::Welcome& a, const ::tokuly::realtime::v1::Welcome& b);

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Ack& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Ack& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::realtime::v1::Ack& a, const ::tokuly::realtime::v1::Ack& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::Ack& a, const ::tokuly::realtime::v1::Ack& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::AppState& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.foreground != 0) obj["foreground"] = toJsonValue(value.foreground);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::AppState& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("foreground")) fromJsonValue(json["foreground"], out.foreground);
}
inline bool operator==(const ::tokuly::realtime::v1::AppState& a, const ::tokuly::realtime::v1::AppState& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::AppState& a, const ::tokuly::realtime::v1::AppState& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::ClientFrame& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.id != 0) obj["id"] = toJsonValue(value.id);
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ClientFrame::Oneof_body_hello>(&value.body)) {
    if (alt->value) obj["hello"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ClientFrame::Oneof_body_ping>(&value.body)) {
    if (alt->value) obj["ping"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ClientFrame::Oneof_body_location>(&value.body)) {
    obj["location"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ClientFrame::Oneof_body_subscribe>(&value.body)) {
    if (alt->value) obj["subscribe"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ClientFrame::Oneof_body_unsubscribe>(&value.body)) {
    if (alt->value) obj["unsubscribe"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ClientFrame::Oneof_body_app_state>(&value.body)) {
    if (alt->value) obj["appState"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ClientFrame::Oneof_body_typing>(&value.body)) {
    if (alt->value) obj["typing"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ClientFrame::Oneof_body_conversation_presence>(&value.body)) {
    if (alt->value) obj["conversationPresence"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::ClientFrame& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("hello")) {
    auto tmp = std::make_unique<::tokuly::realtime::v1::Hello>();
    fromJsonValue(json["hello"], *tmp);
    out.body = ::tokuly::realtime::v1::ClientFrame::Oneof_body_hello{std::move(tmp)};
  }
  if (json.contains("ping")) {
    auto tmp = std::make_unique<::tokuly::realtime::v1::Ping>();
    fromJsonValue(json["ping"], *tmp);
    out.body = ::tokuly::realtime::v1::ClientFrame::Oneof_body_ping{std::move(tmp)};
  }
  if (json.contains("location")) {
    ::tokuly::realtime::v1::ClientFrame::Oneof_body_location alt;
    fromJsonValue(json["location"], alt.value);
    out.body = std::move(alt);
  }
  if (json.contains("subscribe")) {
    auto tmp = std::make_unique<::tokuly::realtime::v1::Subscribe>();
    fromJsonValue(json["subscribe"], *tmp);
    out.body = ::tokuly::realtime::v1::ClientFrame::Oneof_body_subscribe{std::move(tmp)};
  }
  if (json.contains("unsubscribe")) {
    auto tmp = std::make_unique<::tokuly::realtime::v1::Unsubscribe>();
    fromJsonValue(json["unsubscribe"], *tmp);
    out.body = ::tokuly::realtime::v1::ClientFrame::Oneof_body_unsubscribe{std::move(tmp)};
  }
  if (json.contains("appState")) {
    auto tmp = std::make_unique<::tokuly::realtime::v1::AppState>();
    fromJsonValue(json["appState"], *tmp);
    out.body = ::tokuly::realtime::v1::ClientFrame::Oneof_body_app_state{std::move(tmp)};
  }
  if (json.contains("typing")) {
    auto tmp = std::make_unique<::tokuly::realtime::v1::Typing>();
    fromJsonValue(json["typing"], *tmp);
    out.body = ::tokuly::realtime::v1::ClientFrame::Oneof_body_typing{std::move(tmp)};
  }
  if (json.contains("conversationPresence")) {
    auto tmp = std::make_unique<::tokuly::realtime::v1::ConversationPresence>();
    fromJsonValue(json["conversationPresence"], *tmp);
    out.body = ::tokuly::realtime::v1::ClientFrame::Oneof_body_conversation_presence{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::realtime::v1::ClientFrame& a, const ::tokuly::realtime::v1::ClientFrame& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::ClientFrame& a, const ::tokuly::realtime::v1::ClientFrame& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::ConversationPresence& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (value.present != 0) obj["present"] = toJsonValue(value.present);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::ConversationPresence& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("present")) fromJsonValue(json["present"], out.present);
}
inline bool operator==(const ::tokuly::realtime::v1::ConversationPresence& a, const ::tokuly::realtime::v1::ConversationPresence& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::ConversationPresence& a, const ::tokuly::realtime::v1::ConversationPresence& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Error& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.code.empty()) obj["code"] = toJsonValue(value.code);
  if (!value.message.empty()) obj["message"] = toJsonValue(value.message);
  if (value.fatal != 0) obj["fatal"] = toJsonValue(value.fatal);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Error& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("code")) fromJsonValue(json["code"], out.code);
  if (json.contains("message")) fromJsonValue(json["message"], out.message);
  if (json.contains("fatal")) fromJsonValue(json["fatal"], out.fatal);
}
inline bool operator==(const ::tokuly::realtime::v1::Error& a, const ::tokuly::realtime::v1::Error& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::Error& a, const ::tokuly::realtime::v1::Error& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Event& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.type.empty()) obj["type"] = toJsonValue(value.type);
  if (!value.payload.data.empty()) obj["payload"] = toJsonValue(value.payload);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Event& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("type")) fromJsonValue(json["type"], out.type);
  if (json.contains("payload")) fromJsonValue(json["payload"], out.payload);
}
inline bool operator==(const ::tokuly::realtime::v1::Event& a, const ::tokuly::realtime::v1::Event& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::Event& a, const ::tokuly::realtime::v1::Event& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::GetEndpointsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::GetEndpointsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::realtime::v1::GetEndpointsRequest& a, const ::tokuly::realtime::v1::GetEndpointsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::GetEndpointsRequest& a, const ::tokuly::realtime::v1::GetEndpointsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::GetEndpointsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.webtransport_url.empty()) obj["webtransportUrl"] = toJsonValue(value.webtransport_url);
  if (!value.webtransport_cert_hashes.empty()) obj["webtransportCertHashes"] = toJsonValue(value.webtransport_cert_hashes);
  if (!value.websocket_url.empty()) obj["websocketUrl"] = toJsonValue(value.websocket_url);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::GetEndpointsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("webtransportUrl")) fromJsonValue(json["webtransportUrl"], out.webtransport_url);
  if (json.contains("webtransportCertHashes")) fromJsonValue(json["webtransportCertHashes"], out.webtransport_cert_hashes);
  if (json.contains("websocketUrl")) fromJsonValue(json["websocketUrl"], out.websocket_url);
}
inline bool operator==(const ::tokuly::realtime::v1::GetEndpointsResponse& a, const ::tokuly::realtime::v1::GetEndpointsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::GetEndpointsResponse& a, const ::tokuly::realtime::v1::GetEndpointsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Hello& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.access_token.empty()) obj["accessToken"] = toJsonValue(value.access_token);
  if (static_cast<int32_t>(value.platform) != 0) obj["platform"] = toJsonValue(value.platform);
  if (!value.app_version.empty()) obj["appVersion"] = toJsonValue(value.app_version);
  if (!value.device_id.empty()) obj["deviceId"] = toJsonValue(value.device_id);
  if (value.foreground != 0) obj["foreground"] = toJsonValue(value.foreground);
  if (!value.topics.empty()) obj["topics"] = toJsonValue(value.topics);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Hello& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("accessToken")) fromJsonValue(json["accessToken"], out.access_token);
  if (json.contains("platform")) fromJsonValue(json["platform"], out.platform);
  if (json.contains("appVersion")) fromJsonValue(json["appVersion"], out.app_version);
  if (json.contains("deviceId")) fromJsonValue(json["deviceId"], out.device_id);
  if (json.contains("foreground")) fromJsonValue(json["foreground"], out.foreground);
  if (json.contains("topics")) fromJsonValue(json["topics"], out.topics);
}
inline bool operator==(const ::tokuly::realtime::v1::Hello& a, const ::tokuly::realtime::v1::Hello& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::Hello& a, const ::tokuly::realtime::v1::Hello& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Ping& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.nonce != 0) obj["nonce"] = toJsonValue(value.nonce);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Ping& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("nonce")) fromJsonValue(json["nonce"], out.nonce);
}
inline bool operator==(const ::tokuly::realtime::v1::Ping& a, const ::tokuly::realtime::v1::Ping& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::Ping& a, const ::tokuly::realtime::v1::Ping& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Pong& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.nonce != 0) obj["nonce"] = toJsonValue(value.nonce);
  if (value.server_time.seconds != 0 || value.server_time.nanos != 0) obj["serverTime"] = toJsonValue(value.server_time);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Pong& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("nonce")) fromJsonValue(json["nonce"], out.nonce);
  if (json.contains("serverTime")) fromJsonValue(json["serverTime"], out.server_time);
}
inline bool operator==(const ::tokuly::realtime::v1::Pong& a, const ::tokuly::realtime::v1::Pong& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::Pong& a, const ::tokuly::realtime::v1::Pong& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::PresenceEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.online != 0) obj["online"] = toJsonValue(value.online);
  if (value.last_seen_at.seconds != 0 || value.last_seen_at.nanos != 0) obj["lastSeenAt"] = toJsonValue(value.last_seen_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::PresenceEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("online")) fromJsonValue(json["online"], out.online);
  if (json.contains("lastSeenAt")) fromJsonValue(json["lastSeenAt"], out.last_seen_at);
}
inline bool operator==(const ::tokuly::realtime::v1::PresenceEvent& a, const ::tokuly::realtime::v1::PresenceEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::PresenceEvent& a, const ::tokuly::realtime::v1::PresenceEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::ServerFrame& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.reply_to != 0) obj["replyTo"] = toJsonValue(value.reply_to);
  if (!value.topic.empty()) obj["topic"] = toJsonValue(value.topic);
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ServerFrame::Oneof_body_welcome>(&value.body)) {
    if (alt->value) obj["welcome"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ServerFrame::Oneof_body_pong>(&value.body)) {
    if (alt->value) obj["pong"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ServerFrame::Oneof_body_ack>(&value.body)) {
    if (alt->value) obj["ack"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ServerFrame::Oneof_body_error>(&value.body)) {
    if (alt->value) obj["error"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ServerFrame::Oneof_body_presence>(&value.body)) {
    if (alt->value) obj["presence"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ServerFrame::Oneof_body_topic_stats>(&value.body)) {
    if (alt->value) obj["topicStats"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ServerFrame::Oneof_body_event>(&value.body)) {
    if (alt->value) obj["event"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::realtime::v1::ServerFrame::Oneof_body_unsubscribed>(&value.body)) {
    if (alt->value) obj["unsubscribed"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::ServerFrame& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("replyTo")) fromJsonValue(json["replyTo"], out.reply_to);
  if (json.contains("topic")) fromJsonValue(json["topic"], out.topic);
  if (json.contains("welcome")) {
    auto tmp = std::make_unique<::tokuly::realtime::v1::Welcome>();
    fromJsonValue(json["welcome"], *tmp);
    out.body = ::tokuly::realtime::v1::ServerFrame::Oneof_body_welcome{std::move(tmp)};
  }
  if (json.contains("pong")) {
    auto tmp = std::make_unique<::tokuly::realtime::v1::Pong>();
    fromJsonValue(json["pong"], *tmp);
    out.body = ::tokuly::realtime::v1::ServerFrame::Oneof_body_pong{std::move(tmp)};
  }
  if (json.contains("ack")) {
    auto tmp = std::make_unique<::tokuly::realtime::v1::Ack>();
    fromJsonValue(json["ack"], *tmp);
    out.body = ::tokuly::realtime::v1::ServerFrame::Oneof_body_ack{std::move(tmp)};
  }
  if (json.contains("error")) {
    auto tmp = std::make_unique<::tokuly::realtime::v1::Error>();
    fromJsonValue(json["error"], *tmp);
    out.body = ::tokuly::realtime::v1::ServerFrame::Oneof_body_error{std::move(tmp)};
  }
  if (json.contains("presence")) {
    auto tmp = std::make_unique<::tokuly::realtime::v1::PresenceEvent>();
    fromJsonValue(json["presence"], *tmp);
    out.body = ::tokuly::realtime::v1::ServerFrame::Oneof_body_presence{std::move(tmp)};
  }
  if (json.contains("topicStats")) {
    auto tmp = std::make_unique<::tokuly::realtime::v1::TopicStats>();
    fromJsonValue(json["topicStats"], *tmp);
    out.body = ::tokuly::realtime::v1::ServerFrame::Oneof_body_topic_stats{std::move(tmp)};
  }
  if (json.contains("event")) {
    auto tmp = std::make_unique<::tokuly::realtime::v1::Event>();
    fromJsonValue(json["event"], *tmp);
    out.body = ::tokuly::realtime::v1::ServerFrame::Oneof_body_event{std::move(tmp)};
  }
  if (json.contains("unsubscribed")) {
    auto tmp = std::make_unique<::tokuly::realtime::v1::Unsubscribed>();
    fromJsonValue(json["unsubscribed"], *tmp);
    out.body = ::tokuly::realtime::v1::ServerFrame::Oneof_body_unsubscribed{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::realtime::v1::ServerFrame& a, const ::tokuly::realtime::v1::ServerFrame& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::ServerFrame& a, const ::tokuly::realtime::v1::ServerFrame& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Subscribe& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.topics.empty()) obj["topics"] = toJsonValue(value.topics);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Subscribe& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("topics")) fromJsonValue(json["topics"], out.topics);
}
inline bool operator==(const ::tokuly::realtime::v1::Subscribe& a, const ::tokuly::realtime::v1::Subscribe& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::Subscribe& a, const ::tokuly::realtime::v1::Subscribe& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::TopicStats& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.subscriber_count != 0) obj["subscriberCount"] = toJsonValue(value.subscriber_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::TopicStats& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("subscriberCount")) fromJsonValue(json["subscriberCount"], out.subscriber_count);
}
inline bool operator==(const ::tokuly::realtime::v1::TopicStats& a, const ::tokuly::realtime::v1::TopicStats& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::TopicStats& a, const ::tokuly::realtime::v1::TopicStats& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Typing& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.conversation_id.empty()) obj["conversationId"] = toJsonValue(value.conversation_id);
  if (value.typing != 0) obj["typing"] = toJsonValue(value.typing);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Typing& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("conversationId")) fromJsonValue(json["conversationId"], out.conversation_id);
  if (json.contains("typing")) fromJsonValue(json["typing"], out.typing);
}
inline bool operator==(const ::tokuly::realtime::v1::Typing& a, const ::tokuly::realtime::v1::Typing& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::Typing& a, const ::tokuly::realtime::v1::Typing& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Unsubscribe& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.topics.empty()) obj["topics"] = toJsonValue(value.topics);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Unsubscribe& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("topics")) fromJsonValue(json["topics"], out.topics);
}
inline bool operator==(const ::tokuly::realtime::v1::Unsubscribe& a, const ::tokuly::realtime::v1::Unsubscribe& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::Unsubscribe& a, const ::tokuly::realtime::v1::Unsubscribe& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Unsubscribed& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.topic.empty()) obj["topic"] = toJsonValue(value.topic);
  if (!value.reason.empty()) obj["reason"] = toJsonValue(value.reason);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Unsubscribed& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("topic")) fromJsonValue(json["topic"], out.topic);
  if (json.contains("reason")) fromJsonValue(json["reason"], out.reason);
}
inline bool operator==(const ::tokuly::realtime::v1::Unsubscribed& a, const ::tokuly::realtime::v1::Unsubscribed& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::Unsubscribed& a, const ::tokuly::realtime::v1::Unsubscribed& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::realtime::v1::Welcome& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.connection_id.empty()) obj["connectionId"] = toJsonValue(value.connection_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  if (value.server_time.seconds != 0 || value.server_time.nanos != 0) obj["serverTime"] = toJsonValue(value.server_time);
  if (value.ping_interval_seconds != 0) obj["pingIntervalSeconds"] = toJsonValue(value.ping_interval_seconds);
  if (!value.transport.empty()) obj["transport"] = toJsonValue(value.transport);
  if (value.moving_interval_seconds != 0) obj["movingIntervalSeconds"] = toJsonValue(value.moving_interval_seconds);
  if (value.stationary_interval_seconds != 0) obj["stationaryIntervalSeconds"] = toJsonValue(value.stationary_interval_seconds);
  if (value.protocol_version != 0) obj["protocolVersion"] = toJsonValue(value.protocol_version);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::realtime::v1::Welcome& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("connectionId")) fromJsonValue(json["connectionId"], out.connection_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
  if (json.contains("serverTime")) fromJsonValue(json["serverTime"], out.server_time);
  if (json.contains("pingIntervalSeconds")) fromJsonValue(json["pingIntervalSeconds"], out.ping_interval_seconds);
  if (json.contains("transport")) fromJsonValue(json["transport"], out.transport);
  if (json.contains("movingIntervalSeconds")) fromJsonValue(json["movingIntervalSeconds"], out.moving_interval_seconds);
  if (json.contains("stationaryIntervalSeconds")) fromJsonValue(json["stationaryIntervalSeconds"], out.stationary_interval_seconds);
  if (json.contains("protocolVersion")) fromJsonValue(json["protocolVersion"], out.protocol_version);
}
inline bool operator==(const ::tokuly::realtime::v1::Welcome& a, const ::tokuly::realtime::v1::Welcome& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::realtime::v1::Welcome& a, const ::tokuly::realtime::v1::Welcome& b) { return !(a == b); }

}  // namespace v1
}  // namespace realtime
}  // namespace tokuly

