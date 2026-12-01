// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/ask/v1/ask.proto), generator cpp-generate/1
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
namespace ask {
namespace v1 {
struct AddPollQuestionRequest;
struct AddPollQuestionResponse;
struct Answer;
struct AnswerQuestionRequest;
struct AnswerQuestionResponse;
struct AskEvent;
struct AskQuestionRequest;
struct AskQuestionResponse;
struct BlockSenderRequest;
struct BlockSenderResponse;
struct BuyHintRequest;
struct BuyHintResponse;
struct ClosePromptRequest;
struct ClosePromptResponse;
struct CreatePromptRequest;
struct CreatePromptResponse;
struct DeleteAnswerRequest;
struct DeleteAnswerResponse;
struct DeletePromptRequest;
struct DeletePromptResponse;
struct DeleteQuestionRequest;
struct DeleteQuestionResponse;
struct DeleteResponseRequest;
struct DeleteResponseResponse;
struct Flame;
struct FlameReceived;
struct FlameSummary;
struct GetBoxRequest;
struct GetBoxResponse;
struct GetFlameSummaryRequest;
struct GetFlameSummaryResponse;
struct GetInboxCountsRequest;
struct GetInboxCountsResponse;
struct GetPromptRequest;
struct GetPromptResponse;
struct GetQuestionRequest;
struct GetQuestionResponse;
struct GetRoundRequest;
struct GetRoundResponse;
struct GetSettingsRequest;
struct GetSettingsResponse;
struct GetTopFlamesRequest;
struct GetTopFlamesResponse;
struct Hint;
struct InboxCounts;
struct InspectFlameRequest;
struct InspectFlameResponse;
struct InspectPromptResponseRequest;
struct InspectPromptResponseResponse;
struct InspectQuestionRequest;
struct InspectQuestionResponse;
struct ListAnswersRequest;
struct ListAnswersResponse;
struct ListAskedQuestionsRequest;
struct ListAskedQuestionsResponse;
struct ListFlamesRequest;
struct ListFlamesResponse;
struct ListFriendPromptsRequest;
struct ListFriendPromptsResponse;
struct ListInboxRequest;
struct ListInboxResponse;
struct ListPollQuestionsRequest;
struct ListPollQuestionsResponse;
struct ListPromptResponsesRequest;
struct ListPromptResponsesResponse;
struct ListPromptsRequest;
struct ListPromptsResponse;
struct ListPublishedResponsesRequest;
struct ListPublishedResponsesResponse;
struct ListSenderBlocksRequest;
struct ListSenderBlocksResponse;
struct MarkFlamesSeenRequest;
struct MarkFlamesSeenResponse;
struct MarkQuestionsReadRequest;
struct MarkQuestionsReadResponse;
struct MoveQuestionRequest;
struct MoveQuestionResponse;
struct MutedWords;
struct Poll;
struct PollQuestion;
struct PollQuestionEntry;
struct Prompt;
struct PromptResponse;
struct PromptResponseReceived;
struct Question;
struct QuestionAnswered;
struct QuestionBox;
struct QuestionCount;
struct QuestionReceived;
struct ReleaseResponseRequest;
struct ReleaseResponseResponse;
struct RespondToPromptRequest;
struct RespondToPromptResponse;
struct Round;
struct SenderBlock;
struct SenderRecord;
struct SetPollQuestionEnabledRequest;
struct SetPollQuestionEnabledResponse;
struct SetResponsePublishedRequest;
struct SetResponsePublishedResponse;
struct Settings;
struct ShufflePollRequest;
struct ShufflePollResponse;
struct SkipPollRequest;
struct SkipPollResponse;
struct TopFlameEntry;
struct UnblockSenderRequest;
struct UnblockSenderResponse;
struct UpdateAnswerRequest;
struct UpdateAnswerResponse;
struct UpdateSettingsRequest;
struct UpdateSettingsResponse;
struct VoteRequest;
struct VoteResponse;
struct WithdrawQuestionRequest;
struct WithdrawQuestionResponse;
using ::tokuly::toJsonValue;
using ::tokuly::fromJsonValue;
enum class AnswerAudience : int32_t {
  ANSWER_AUDIENCE_UNSPECIFIED = 0,
  ANSWER_AUDIENCE_PUBLIC = 1,
  ANSWER_AUDIENCE_FRIENDS = 2,
  ANSWER_AUDIENCE_PRIVATE = 3,
};

enum class AskerAudience : int32_t {
  ASKER_AUDIENCE_UNSPECIFIED = 0,
  ASKER_AUDIENCE_SIGNED_IN = 1,
  ASKER_AUDIENCE_FRIENDS = 2,
};

enum class BlockSource : int32_t {
  BLOCK_SOURCE_UNSPECIFIED = 0,
  BLOCK_SOURCE_QUESTION = 1,
  BLOCK_SOURCE_PROMPT_RESPONSE = 2,
  BLOCK_SOURCE_FLAME = 3,
};

enum class HintKind : int32_t {
  HINT_KIND_UNSPECIFIED = 0,
  HINT_KIND_INITIAL = 1,
  HINT_KIND_SCHOOL = 2,
  HINT_KIND_FRIEND_MONTHS = 3,
};

enum class QuestionFolder : int32_t {
  QUESTION_FOLDER_UNSPECIFIED = 0,
  QUESTION_FOLDER_INBOX = 1,
  QUESTION_FOLDER_ANSWERED = 2,
  QUESTION_FOLDER_ARCHIVED = 3,
  QUESTION_FOLDER_FILTERED = 4,
};

enum class ResponseFilter : int32_t {
  RESPONSE_FILTER_UNSPECIFIED = 0,
  RESPONSE_FILTER_RECEIVED = 1,
  RESPONSE_FILTER_PUBLISHED = 2,
  RESPONSE_FILTER_HELD = 3,
};

enum class RoundState : int32_t {
  ROUND_STATE_UNSPECIFIED = 0,
  ROUND_STATE_ACTIVE = 1,
  ROUND_STATE_COOLDOWN = 2,
};

enum class SentState : int32_t {
  SENT_STATE_UNSPECIFIED = 0,
  SENT_STATE_WAITING = 1,
  SENT_STATE_ANSWERED = 2,
};

struct AddPollQuestionRequest {
  std::unique_ptr<::tokuly::common::v1::LocalizedText> text;
  std::string emoji{};
};

struct AddPollQuestionResponse {
  std::unique_ptr<::tokuly::ask::v1::PollQuestionEntry> question;
};

struct Answer {
  std::string text{};
  std::unique_ptr<::tokuly::common::v1::Image> image;
  std::unique_ptr<::tokuly::common::v1::StampRef> stamp;
  ::tokuly::ask::v1::AnswerAudience audience{};
  ::tokuly::Timestamp answered_at{};
  ::tokuly::Timestamp edited_at{};
};

struct AnswerQuestionRequest {
  std::string question_id{};
  std::string text{};
  std::string image_asset_id{};
  std::string stamp_id{};
  ::tokuly::ask::v1::AnswerAudience audience{};
};

struct AnswerQuestionResponse {
  std::unique_ptr<::tokuly::ask::v1::Question> question;
};

struct AskEvent {
  struct Oneof_event_question_received { std::unique_ptr<::tokuly::ask::v1::QuestionReceived> value; };
  struct Oneof_event_question_answered { std::unique_ptr<::tokuly::ask::v1::QuestionAnswered> value; };
  struct Oneof_event_flame_received { std::unique_ptr<::tokuly::ask::v1::FlameReceived> value; };
  struct Oneof_event_prompt_response_received { std::unique_ptr<::tokuly::ask::v1::PromptResponseReceived> value; };
  enum class EventCase { kNone = 0, kQuestionReceived, kQuestionAnswered, kFlameReceived, kPromptResponseReceived };
  std::variant<std::monostate, Oneof_event_question_received, Oneof_event_question_answered, Oneof_event_flame_received, Oneof_event_prompt_response_received> event;
  EventCase event_case() const {
    if (std::holds_alternative<Oneof_event_question_received>(event)) return EventCase::kQuestionReceived;
    if (std::holds_alternative<Oneof_event_question_answered>(event)) return EventCase::kQuestionAnswered;
    if (std::holds_alternative<Oneof_event_flame_received>(event)) return EventCase::kFlameReceived;
    if (std::holds_alternative<Oneof_event_prompt_response_received>(event)) return EventCase::kPromptResponseReceived;
    return EventCase::kNone;
  }
};

struct AskQuestionRequest {
  std::string user{};
  std::string text{};
  bool signed_{};
  std::string image_asset_id{};
};

struct AskQuestionResponse {
  std::unique_ptr<::tokuly::ask::v1::Question> question;
};

struct BlockSenderRequest {
  struct Oneof_target_question_id { std::string value; };
  struct Oneof_target_prompt_response_id { std::string value; };
  struct Oneof_target_flame_id { std::string value; };
  enum class TargetCase { kNone = 0, kQuestionId, kPromptResponseId, kFlameId };
  std::variant<std::monostate, Oneof_target_question_id, Oneof_target_prompt_response_id, Oneof_target_flame_id> target;
  TargetCase target_case() const {
    if (std::holds_alternative<Oneof_target_question_id>(target)) return TargetCase::kQuestionId;
    if (std::holds_alternative<Oneof_target_prompt_response_id>(target)) return TargetCase::kPromptResponseId;
    if (std::holds_alternative<Oneof_target_flame_id>(target)) return TargetCase::kFlameId;
    return TargetCase::kNone;
  }
};

struct BlockSenderResponse {
  std::unique_ptr<::tokuly::ask::v1::SenderBlock> block;
};

struct BuyHintRequest {
  std::string flame_id{};
  std::string idempotency_key{};
};

struct BuyHintResponse {
  std::unique_ptr<::tokuly::ask::v1::Flame> flame;
  std::unique_ptr<::tokuly::ask::v1::Hint> hint;
  int64_t coins_spent{};
};

struct ClosePromptRequest {
  std::string prompt_id{};
};

struct ClosePromptResponse {
  std::unique_ptr<::tokuly::ask::v1::Prompt> prompt;
};

struct CreatePromptRequest {
  std::string text{};
  std::string emoji{};
  int32_t duration_seconds{};
};

struct CreatePromptResponse {
  std::unique_ptr<::tokuly::ask::v1::Prompt> prompt;
};

struct DeleteAnswerRequest {
  std::string question_id{};
};

struct DeleteAnswerResponse {
  std::unique_ptr<::tokuly::ask::v1::Question> question;
};

struct DeletePromptRequest {
  std::string prompt_id{};
};

struct DeletePromptResponse {
};

struct DeleteQuestionRequest {
  std::string question_id{};
};

struct DeleteQuestionResponse {
};

struct DeleteResponseRequest {
  std::string response_id{};
};

struct DeleteResponseResponse {
};

struct Flame {
  std::string id{};
  std::unique_ptr<::tokuly::ask::v1::PollQuestion> question;
  ::tokuly::Timestamp created_at{};
  bool seen{};
  std::vector<std::unique_ptr<::tokuly::ask::v1::Hint>> hints;
  int64_t next_hint_price{};
};

struct FlameReceived {
  std::unique_ptr<::tokuly::ask::v1::Flame> flame;
  int32_t unseen{};
};

struct FlameSummary {
  int32_t total{};
  int32_t unseen{};
  int32_t this_week{};
  std::vector<std::unique_ptr<::tokuly::ask::v1::QuestionCount>> top_questions;
};

struct GetBoxRequest {
  std::string user{};
};

struct GetBoxResponse {
  std::unique_ptr<::tokuly::ask::v1::QuestionBox> box;
};

struct GetFlameSummaryRequest {
};

struct GetFlameSummaryResponse {
  std::unique_ptr<::tokuly::ask::v1::FlameSummary> summary;
};

struct GetInboxCountsRequest {
};

struct GetInboxCountsResponse {
  std::unique_ptr<::tokuly::ask::v1::InboxCounts> counts;
};

struct GetPromptRequest {
  std::string prompt_id{};
};

struct GetPromptResponse {
  std::unique_ptr<::tokuly::ask::v1::Prompt> prompt;
  std::vector<std::unique_ptr<::tokuly::ask::v1::PromptResponse>> responses;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
  std::unique_ptr<::tokuly::ask::v1::PromptResponse> my_response;
};

struct GetQuestionRequest {
  std::string question_id{};
};

struct GetQuestionResponse {
  std::unique_ptr<::tokuly::ask::v1::Question> question;
};

struct GetRoundRequest {
};

struct GetRoundResponse {
  std::unique_ptr<::tokuly::ask::v1::Round> round;
};

struct GetSettingsRequest {
};

struct GetSettingsResponse {
  std::unique_ptr<::tokuly::ask::v1::Settings> settings;
};

struct GetTopFlamesRequest {
};

struct GetTopFlamesResponse {
  std::vector<std::unique_ptr<::tokuly::ask::v1::TopFlameEntry>> entries;
  ::tokuly::Timestamp week_start{};
  int32_t my_count{};
};

struct Hint {
  ::tokuly::ask::v1::HintKind kind{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> text;
  std::string value{};
};

struct InboxCounts {
  int32_t unread{};
  int32_t inbox{};
  int32_t answered{};
  int32_t archived{};
  int32_t filtered{};
};

struct InspectFlameRequest {
  std::string flame_id{};
};

struct InspectFlameResponse {
  std::unique_ptr<::tokuly::ask::v1::SenderRecord> record;
  std::unique_ptr<::tokuly::ask::v1::PollQuestion> question;
  int32_t hints_bought{};
};

struct InspectPromptResponseRequest {
  std::string response_id{};
};

struct InspectPromptResponseResponse {
  std::unique_ptr<::tokuly::ask::v1::SenderRecord> record;
  std::string text{};
  std::string prompt_id{};
  std::string prompt_text{};
  bool published{};
  bool held{};
  ::tokuly::Timestamp removed_at{};
  std::unique_ptr<::tokuly::common::v1::Image> image;
};

struct InspectQuestionRequest {
  std::string question_id{};
};

struct InspectQuestionResponse {
  std::unique_ptr<::tokuly::ask::v1::SenderRecord> record;
  std::string text{};
  std::unique_ptr<::tokuly::common::v1::Image> image;
  ::tokuly::ask::v1::QuestionFolder folder{};
  std::unique_ptr<::tokuly::ask::v1::Answer> answer;
  ::tokuly::Timestamp removed_at{};
};

struct ListAnswersRequest {
  std::string user{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListAnswersResponse {
  std::vector<std::unique_ptr<::tokuly::ask::v1::Question>> questions;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListAskedQuestionsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListAskedQuestionsResponse {
  std::vector<std::unique_ptr<::tokuly::ask::v1::Question>> questions;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListFlamesRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFlamesResponse {
  std::vector<std::unique_ptr<::tokuly::ask::v1::Flame>> flames;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListFriendPromptsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListFriendPromptsResponse {
  std::vector<std::unique_ptr<::tokuly::ask::v1::Prompt>> prompts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListInboxRequest {
  ::tokuly::ask::v1::QuestionFolder folder{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListInboxResponse {
  std::vector<std::unique_ptr<::tokuly::ask::v1::Question>> questions;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListPollQuestionsRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListPollQuestionsResponse {
  std::vector<std::unique_ptr<::tokuly::ask::v1::PollQuestionEntry>> questions;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListPromptResponsesRequest {
  std::string prompt_id{};
  ::tokuly::ask::v1::ResponseFilter filter{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListPromptResponsesResponse {
  std::vector<std::unique_ptr<::tokuly::ask::v1::PromptResponse>> responses;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListPromptsRequest {
  std::string user{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListPromptsResponse {
  std::vector<std::unique_ptr<::tokuly::ask::v1::Prompt>> prompts;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListPublishedResponsesRequest {
  std::string prompt_id{};
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListPublishedResponsesResponse {
  std::vector<std::unique_ptr<::tokuly::ask::v1::PromptResponse>> responses;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct ListSenderBlocksRequest {
  std::unique_ptr<::tokuly::common::v1::PageRequest> page;
};

struct ListSenderBlocksResponse {
  std::vector<std::unique_ptr<::tokuly::ask::v1::SenderBlock>> blocks;
  std::unique_ptr<::tokuly::common::v1::PageInfo> page;
};

struct MarkFlamesSeenRequest {
  std::vector<std::string> flame_ids;
  bool all{};
};

struct MarkFlamesSeenResponse {
  int32_t unseen{};
};

struct MarkQuestionsReadRequest {
  std::vector<std::string> question_ids;
  bool all{};
};

struct MarkQuestionsReadResponse {
  std::unique_ptr<::tokuly::ask::v1::InboxCounts> counts;
};

struct MoveQuestionRequest {
  std::string question_id{};
  ::tokuly::ask::v1::QuestionFolder folder{};
};

struct MoveQuestionResponse {
  std::unique_ptr<::tokuly::ask::v1::Question> question;
};

struct MutedWords {
  std::vector<std::string> words;
};

struct Poll {
  std::string id{};
  int32_t position{};
  std::unique_ptr<::tokuly::ask::v1::PollQuestion> question;
  std::vector<std::unique_ptr<::tokuly::common::v1::UserSummary>> choices;
  int32_t shuffles_left{};
};

struct PollQuestion {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::LocalizedText> text;
  std::string emoji{};
};

struct PollQuestionEntry {
  std::unique_ptr<::tokuly::ask::v1::PollQuestion> question;
  bool enabled{};
  bool built_in{};
  int64_t use_count{};
  ::tokuly::Timestamp created_at{};
};

struct Prompt {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> owner;
  std::string text{};
  std::string emoji{};
  ::tokuly::Timestamp created_at{};
  ::tokuly::Timestamp closes_at{};
  bool open{};
  int32_t published_count{};
  int32_t response_count{};
  int32_t unseen_count{};
  int32_t held_count{};
  bool responded{};
  bool can_respond{};
  std::string path{};
  bool anonymous_available{};
};

struct PromptResponse {
  std::string id{};
  std::string prompt_id{};
  std::string text{};
  bool anonymous{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> responder;
  ::tokuly::Timestamp created_at{};
  bool published{};
  ::tokuly::Timestamp published_at{};
  bool held{};
  bool seen{};
  bool sent_by_me{};
  std::unique_ptr<::tokuly::common::v1::Image> image;
};

struct PromptResponseReceived {
  std::unique_ptr<::tokuly::ask::v1::PromptResponse> response;
  std::unique_ptr<::tokuly::ask::v1::Prompt> prompt;
};

struct Question {
  std::string id{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> owner;
  std::string text{};
  std::unique_ptr<::tokuly::common::v1::Image> image;
  bool anonymous{};
  std::unique_ptr<::tokuly::common::v1::UserSummary> asker;
  ::tokuly::Timestamp created_at{};
  std::unique_ptr<::tokuly::ask::v1::Answer> answer;
  ::tokuly::ask::v1::QuestionFolder folder{};
  bool read{};
  bool sent_by_me{};
  ::tokuly::ask::v1::SentState sent_state{};
  int32_t like_count{};
  int32_t comment_count{};
  std::string path{};
};

struct QuestionAnswered {
  std::unique_ptr<::tokuly::ask::v1::Question> question;
};

struct QuestionBox {
  std::unique_ptr<::tokuly::common::v1::UserSummary> owner;
  bool open{};
  std::string prompt{};
  ::tokuly::ask::v1::AskerAudience audience{};
  bool allow_signed{};
  bool allow_images{};
  bool can_ask{};
  std::string share_url{};
  int32_t answer_count{};
  bool anonymous_available{};
};

struct QuestionCount {
  std::unique_ptr<::tokuly::ask::v1::PollQuestion> question;
  int32_t count{};
};

struct QuestionReceived {
  std::unique_ptr<::tokuly::ask::v1::Question> question;
  std::unique_ptr<::tokuly::ask::v1::InboxCounts> counts;
};

struct ReleaseResponseRequest {
  std::string response_id{};
};

struct ReleaseResponseResponse {
  std::unique_ptr<::tokuly::ask::v1::PromptResponse> response;
};

struct RespondToPromptRequest {
  std::string prompt_id{};
  std::string text{};
  bool signed_{};
  std::string image_asset_id{};
};

struct RespondToPromptResponse {
  std::unique_ptr<::tokuly::ask::v1::PromptResponse> response;
};

struct Round {
  std::string id{};
  ::tokuly::ask::v1::RoundState state{};
  int32_t poll_count{};
  int32_t answered_count{};
  std::unique_ptr<::tokuly::ask::v1::Poll> poll;
  ::tokuly::Timestamp next_round_at{};
  int64_t reward_coins{};
};

struct SenderBlock {
  std::string id{};
  ::tokuly::ask::v1::BlockSource source{};
  std::string preview{};
  ::tokuly::Timestamp created_at{};
};

struct SenderRecord {
  std::unique_ptr<::tokuly::common::v1::UserSummary> sender;
  std::unique_ptr<::tokuly::common::v1::UserSummary> recipient;
  bool signed_{};
  bool dropped{};
  bool sender_banned{};
  ::tokuly::Timestamp created_at{};
};

struct SetPollQuestionEnabledRequest {
  std::string question_id{};
  bool enabled{};
};

struct SetPollQuestionEnabledResponse {
  std::unique_ptr<::tokuly::ask::v1::PollQuestionEntry> question;
};

struct SetResponsePublishedRequest {
  std::string response_id{};
  bool published{};
};

struct SetResponsePublishedResponse {
  std::unique_ptr<::tokuly::ask::v1::PromptResponse> response;
};

struct Settings {
  bool box_open{};
  ::tokuly::ask::v1::AskerAudience audience{};
  std::string box_prompt{};
  bool allow_signed{};
  bool allow_images{};
  std::vector<std::string> muted_words;
  bool in_polls{};
  bool allow_hints{};
};

struct ShufflePollRequest {
  std::string poll_id{};
};

struct ShufflePollResponse {
  std::unique_ptr<::tokuly::ask::v1::Round> round;
};

struct SkipPollRequest {
  std::string poll_id{};
};

struct SkipPollResponse {
  std::unique_ptr<::tokuly::ask::v1::Round> round;
};

struct TopFlameEntry {
  std::unique_ptr<::tokuly::common::v1::UserSummary> user;
  int32_t count{};
  int32_t rank{};
};

struct UnblockSenderRequest {
  std::string block_id{};
};

struct UnblockSenderResponse {
};

struct UpdateAnswerRequest {
  std::string question_id{};
  std::optional<std::string> text;
  std::optional<std::string> image_asset_id;
  std::optional<std::string> stamp_id;
  std::optional<::tokuly::ask::v1::AnswerAudience> audience;
};

struct UpdateAnswerResponse {
  std::unique_ptr<::tokuly::ask::v1::Question> question;
};

struct UpdateSettingsRequest {
  std::optional<bool> box_open;
  std::optional<::tokuly::ask::v1::AskerAudience> audience;
  std::optional<std::string> box_prompt;
  std::optional<bool> allow_signed;
  std::optional<bool> allow_images;
  std::unique_ptr<::tokuly::ask::v1::MutedWords> muted_words;
  std::optional<bool> in_polls;
  std::optional<bool> allow_hints;
};

struct UpdateSettingsResponse {
  std::unique_ptr<::tokuly::ask::v1::Settings> settings;
};

struct VoteRequest {
  std::string poll_id{};
  std::string user_id{};
};

struct VoteResponse {
  std::unique_ptr<::tokuly::ask::v1::Round> round;
};

struct WithdrawQuestionRequest {
  std::string question_id{};
};

struct WithdrawQuestionResponse {
};

inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::AnswerAudience value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AnswerAudience& out);
inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::AskerAudience value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AskerAudience& out);
inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::BlockSource value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::BlockSource& out);
inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::HintKind value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::HintKind& out);
inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::QuestionFolder value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::QuestionFolder& out);
inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::ResponseFilter value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ResponseFilter& out);
inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::RoundState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::RoundState& out);
inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::SentState value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SentState& out);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::AddPollQuestionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AddPollQuestionRequest& out);
inline bool operator==(const ::tokuly::ask::v1::AddPollQuestionRequest& a, const ::tokuly::ask::v1::AddPollQuestionRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::AddPollQuestionRequest& a, const ::tokuly::ask::v1::AddPollQuestionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::AddPollQuestionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AddPollQuestionResponse& out);
inline bool operator==(const ::tokuly::ask::v1::AddPollQuestionResponse& a, const ::tokuly::ask::v1::AddPollQuestionResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::AddPollQuestionResponse& a, const ::tokuly::ask::v1::AddPollQuestionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Answer& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Answer& out);
inline bool operator==(const ::tokuly::ask::v1::Answer& a, const ::tokuly::ask::v1::Answer& b);
inline bool operator!=(const ::tokuly::ask::v1::Answer& a, const ::tokuly::ask::v1::Answer& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::AnswerQuestionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AnswerQuestionRequest& out);
inline bool operator==(const ::tokuly::ask::v1::AnswerQuestionRequest& a, const ::tokuly::ask::v1::AnswerQuestionRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::AnswerQuestionRequest& a, const ::tokuly::ask::v1::AnswerQuestionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::AnswerQuestionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AnswerQuestionResponse& out);
inline bool operator==(const ::tokuly::ask::v1::AnswerQuestionResponse& a, const ::tokuly::ask::v1::AnswerQuestionResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::AnswerQuestionResponse& a, const ::tokuly::ask::v1::AnswerQuestionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::AskEvent& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AskEvent& out);
inline bool operator==(const ::tokuly::ask::v1::AskEvent& a, const ::tokuly::ask::v1::AskEvent& b);
inline bool operator!=(const ::tokuly::ask::v1::AskEvent& a, const ::tokuly::ask::v1::AskEvent& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::AskQuestionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AskQuestionRequest& out);
inline bool operator==(const ::tokuly::ask::v1::AskQuestionRequest& a, const ::tokuly::ask::v1::AskQuestionRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::AskQuestionRequest& a, const ::tokuly::ask::v1::AskQuestionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::AskQuestionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AskQuestionResponse& out);
inline bool operator==(const ::tokuly::ask::v1::AskQuestionResponse& a, const ::tokuly::ask::v1::AskQuestionResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::AskQuestionResponse& a, const ::tokuly::ask::v1::AskQuestionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::BlockSenderRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::BlockSenderRequest& out);
inline bool operator==(const ::tokuly::ask::v1::BlockSenderRequest& a, const ::tokuly::ask::v1::BlockSenderRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::BlockSenderRequest& a, const ::tokuly::ask::v1::BlockSenderRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::BlockSenderResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::BlockSenderResponse& out);
inline bool operator==(const ::tokuly::ask::v1::BlockSenderResponse& a, const ::tokuly::ask::v1::BlockSenderResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::BlockSenderResponse& a, const ::tokuly::ask::v1::BlockSenderResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::BuyHintRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::BuyHintRequest& out);
inline bool operator==(const ::tokuly::ask::v1::BuyHintRequest& a, const ::tokuly::ask::v1::BuyHintRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::BuyHintRequest& a, const ::tokuly::ask::v1::BuyHintRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::BuyHintResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::BuyHintResponse& out);
inline bool operator==(const ::tokuly::ask::v1::BuyHintResponse& a, const ::tokuly::ask::v1::BuyHintResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::BuyHintResponse& a, const ::tokuly::ask::v1::BuyHintResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ClosePromptRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ClosePromptRequest& out);
inline bool operator==(const ::tokuly::ask::v1::ClosePromptRequest& a, const ::tokuly::ask::v1::ClosePromptRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::ClosePromptRequest& a, const ::tokuly::ask::v1::ClosePromptRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ClosePromptResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ClosePromptResponse& out);
inline bool operator==(const ::tokuly::ask::v1::ClosePromptResponse& a, const ::tokuly::ask::v1::ClosePromptResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::ClosePromptResponse& a, const ::tokuly::ask::v1::ClosePromptResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::CreatePromptRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::CreatePromptRequest& out);
inline bool operator==(const ::tokuly::ask::v1::CreatePromptRequest& a, const ::tokuly::ask::v1::CreatePromptRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::CreatePromptRequest& a, const ::tokuly::ask::v1::CreatePromptRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::CreatePromptResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::CreatePromptResponse& out);
inline bool operator==(const ::tokuly::ask::v1::CreatePromptResponse& a, const ::tokuly::ask::v1::CreatePromptResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::CreatePromptResponse& a, const ::tokuly::ask::v1::CreatePromptResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeleteAnswerRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeleteAnswerRequest& out);
inline bool operator==(const ::tokuly::ask::v1::DeleteAnswerRequest& a, const ::tokuly::ask::v1::DeleteAnswerRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::DeleteAnswerRequest& a, const ::tokuly::ask::v1::DeleteAnswerRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeleteAnswerResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeleteAnswerResponse& out);
inline bool operator==(const ::tokuly::ask::v1::DeleteAnswerResponse& a, const ::tokuly::ask::v1::DeleteAnswerResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::DeleteAnswerResponse& a, const ::tokuly::ask::v1::DeleteAnswerResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeletePromptRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeletePromptRequest& out);
inline bool operator==(const ::tokuly::ask::v1::DeletePromptRequest& a, const ::tokuly::ask::v1::DeletePromptRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::DeletePromptRequest& a, const ::tokuly::ask::v1::DeletePromptRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeletePromptResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeletePromptResponse& out);
inline bool operator==(const ::tokuly::ask::v1::DeletePromptResponse& a, const ::tokuly::ask::v1::DeletePromptResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::DeletePromptResponse& a, const ::tokuly::ask::v1::DeletePromptResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeleteQuestionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeleteQuestionRequest& out);
inline bool operator==(const ::tokuly::ask::v1::DeleteQuestionRequest& a, const ::tokuly::ask::v1::DeleteQuestionRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::DeleteQuestionRequest& a, const ::tokuly::ask::v1::DeleteQuestionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeleteQuestionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeleteQuestionResponse& out);
inline bool operator==(const ::tokuly::ask::v1::DeleteQuestionResponse& a, const ::tokuly::ask::v1::DeleteQuestionResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::DeleteQuestionResponse& a, const ::tokuly::ask::v1::DeleteQuestionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeleteResponseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeleteResponseRequest& out);
inline bool operator==(const ::tokuly::ask::v1::DeleteResponseRequest& a, const ::tokuly::ask::v1::DeleteResponseRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::DeleteResponseRequest& a, const ::tokuly::ask::v1::DeleteResponseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeleteResponseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeleteResponseResponse& out);
inline bool operator==(const ::tokuly::ask::v1::DeleteResponseResponse& a, const ::tokuly::ask::v1::DeleteResponseResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::DeleteResponseResponse& a, const ::tokuly::ask::v1::DeleteResponseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Flame& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Flame& out);
inline bool operator==(const ::tokuly::ask::v1::Flame& a, const ::tokuly::ask::v1::Flame& b);
inline bool operator!=(const ::tokuly::ask::v1::Flame& a, const ::tokuly::ask::v1::Flame& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::FlameReceived& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::FlameReceived& out);
inline bool operator==(const ::tokuly::ask::v1::FlameReceived& a, const ::tokuly::ask::v1::FlameReceived& b);
inline bool operator!=(const ::tokuly::ask::v1::FlameReceived& a, const ::tokuly::ask::v1::FlameReceived& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::FlameSummary& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::FlameSummary& out);
inline bool operator==(const ::tokuly::ask::v1::FlameSummary& a, const ::tokuly::ask::v1::FlameSummary& b);
inline bool operator!=(const ::tokuly::ask::v1::FlameSummary& a, const ::tokuly::ask::v1::FlameSummary& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetBoxRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetBoxRequest& out);
inline bool operator==(const ::tokuly::ask::v1::GetBoxRequest& a, const ::tokuly::ask::v1::GetBoxRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::GetBoxRequest& a, const ::tokuly::ask::v1::GetBoxRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetBoxResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetBoxResponse& out);
inline bool operator==(const ::tokuly::ask::v1::GetBoxResponse& a, const ::tokuly::ask::v1::GetBoxResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::GetBoxResponse& a, const ::tokuly::ask::v1::GetBoxResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetFlameSummaryRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetFlameSummaryRequest& out);
inline bool operator==(const ::tokuly::ask::v1::GetFlameSummaryRequest& a, const ::tokuly::ask::v1::GetFlameSummaryRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::GetFlameSummaryRequest& a, const ::tokuly::ask::v1::GetFlameSummaryRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetFlameSummaryResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetFlameSummaryResponse& out);
inline bool operator==(const ::tokuly::ask::v1::GetFlameSummaryResponse& a, const ::tokuly::ask::v1::GetFlameSummaryResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::GetFlameSummaryResponse& a, const ::tokuly::ask::v1::GetFlameSummaryResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetInboxCountsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetInboxCountsRequest& out);
inline bool operator==(const ::tokuly::ask::v1::GetInboxCountsRequest& a, const ::tokuly::ask::v1::GetInboxCountsRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::GetInboxCountsRequest& a, const ::tokuly::ask::v1::GetInboxCountsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetInboxCountsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetInboxCountsResponse& out);
inline bool operator==(const ::tokuly::ask::v1::GetInboxCountsResponse& a, const ::tokuly::ask::v1::GetInboxCountsResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::GetInboxCountsResponse& a, const ::tokuly::ask::v1::GetInboxCountsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetPromptRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetPromptRequest& out);
inline bool operator==(const ::tokuly::ask::v1::GetPromptRequest& a, const ::tokuly::ask::v1::GetPromptRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::GetPromptRequest& a, const ::tokuly::ask::v1::GetPromptRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetPromptResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetPromptResponse& out);
inline bool operator==(const ::tokuly::ask::v1::GetPromptResponse& a, const ::tokuly::ask::v1::GetPromptResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::GetPromptResponse& a, const ::tokuly::ask::v1::GetPromptResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetQuestionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetQuestionRequest& out);
inline bool operator==(const ::tokuly::ask::v1::GetQuestionRequest& a, const ::tokuly::ask::v1::GetQuestionRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::GetQuestionRequest& a, const ::tokuly::ask::v1::GetQuestionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetQuestionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetQuestionResponse& out);
inline bool operator==(const ::tokuly::ask::v1::GetQuestionResponse& a, const ::tokuly::ask::v1::GetQuestionResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::GetQuestionResponse& a, const ::tokuly::ask::v1::GetQuestionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetRoundRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetRoundRequest& out);
inline bool operator==(const ::tokuly::ask::v1::GetRoundRequest& a, const ::tokuly::ask::v1::GetRoundRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::GetRoundRequest& a, const ::tokuly::ask::v1::GetRoundRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetRoundResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetRoundResponse& out);
inline bool operator==(const ::tokuly::ask::v1::GetRoundResponse& a, const ::tokuly::ask::v1::GetRoundResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::GetRoundResponse& a, const ::tokuly::ask::v1::GetRoundResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetSettingsRequest& out);
inline bool operator==(const ::tokuly::ask::v1::GetSettingsRequest& a, const ::tokuly::ask::v1::GetSettingsRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::GetSettingsRequest& a, const ::tokuly::ask::v1::GetSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetSettingsResponse& out);
inline bool operator==(const ::tokuly::ask::v1::GetSettingsResponse& a, const ::tokuly::ask::v1::GetSettingsResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::GetSettingsResponse& a, const ::tokuly::ask::v1::GetSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetTopFlamesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetTopFlamesRequest& out);
inline bool operator==(const ::tokuly::ask::v1::GetTopFlamesRequest& a, const ::tokuly::ask::v1::GetTopFlamesRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::GetTopFlamesRequest& a, const ::tokuly::ask::v1::GetTopFlamesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetTopFlamesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetTopFlamesResponse& out);
inline bool operator==(const ::tokuly::ask::v1::GetTopFlamesResponse& a, const ::tokuly::ask::v1::GetTopFlamesResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::GetTopFlamesResponse& a, const ::tokuly::ask::v1::GetTopFlamesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Hint& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Hint& out);
inline bool operator==(const ::tokuly::ask::v1::Hint& a, const ::tokuly::ask::v1::Hint& b);
inline bool operator!=(const ::tokuly::ask::v1::Hint& a, const ::tokuly::ask::v1::Hint& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::InboxCounts& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::InboxCounts& out);
inline bool operator==(const ::tokuly::ask::v1::InboxCounts& a, const ::tokuly::ask::v1::InboxCounts& b);
inline bool operator!=(const ::tokuly::ask::v1::InboxCounts& a, const ::tokuly::ask::v1::InboxCounts& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::InspectFlameRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::InspectFlameRequest& out);
inline bool operator==(const ::tokuly::ask::v1::InspectFlameRequest& a, const ::tokuly::ask::v1::InspectFlameRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::InspectFlameRequest& a, const ::tokuly::ask::v1::InspectFlameRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::InspectFlameResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::InspectFlameResponse& out);
inline bool operator==(const ::tokuly::ask::v1::InspectFlameResponse& a, const ::tokuly::ask::v1::InspectFlameResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::InspectFlameResponse& a, const ::tokuly::ask::v1::InspectFlameResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::InspectPromptResponseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::InspectPromptResponseRequest& out);
inline bool operator==(const ::tokuly::ask::v1::InspectPromptResponseRequest& a, const ::tokuly::ask::v1::InspectPromptResponseRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::InspectPromptResponseRequest& a, const ::tokuly::ask::v1::InspectPromptResponseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::InspectPromptResponseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::InspectPromptResponseResponse& out);
inline bool operator==(const ::tokuly::ask::v1::InspectPromptResponseResponse& a, const ::tokuly::ask::v1::InspectPromptResponseResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::InspectPromptResponseResponse& a, const ::tokuly::ask::v1::InspectPromptResponseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::InspectQuestionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::InspectQuestionRequest& out);
inline bool operator==(const ::tokuly::ask::v1::InspectQuestionRequest& a, const ::tokuly::ask::v1::InspectQuestionRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::InspectQuestionRequest& a, const ::tokuly::ask::v1::InspectQuestionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::InspectQuestionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::InspectQuestionResponse& out);
inline bool operator==(const ::tokuly::ask::v1::InspectQuestionResponse& a, const ::tokuly::ask::v1::InspectQuestionResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::InspectQuestionResponse& a, const ::tokuly::ask::v1::InspectQuestionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListAnswersRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListAnswersRequest& out);
inline bool operator==(const ::tokuly::ask::v1::ListAnswersRequest& a, const ::tokuly::ask::v1::ListAnswersRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::ListAnswersRequest& a, const ::tokuly::ask::v1::ListAnswersRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListAnswersResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListAnswersResponse& out);
inline bool operator==(const ::tokuly::ask::v1::ListAnswersResponse& a, const ::tokuly::ask::v1::ListAnswersResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::ListAnswersResponse& a, const ::tokuly::ask::v1::ListAnswersResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListAskedQuestionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListAskedQuestionsRequest& out);
inline bool operator==(const ::tokuly::ask::v1::ListAskedQuestionsRequest& a, const ::tokuly::ask::v1::ListAskedQuestionsRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::ListAskedQuestionsRequest& a, const ::tokuly::ask::v1::ListAskedQuestionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListAskedQuestionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListAskedQuestionsResponse& out);
inline bool operator==(const ::tokuly::ask::v1::ListAskedQuestionsResponse& a, const ::tokuly::ask::v1::ListAskedQuestionsResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::ListAskedQuestionsResponse& a, const ::tokuly::ask::v1::ListAskedQuestionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListFlamesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListFlamesRequest& out);
inline bool operator==(const ::tokuly::ask::v1::ListFlamesRequest& a, const ::tokuly::ask::v1::ListFlamesRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::ListFlamesRequest& a, const ::tokuly::ask::v1::ListFlamesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListFlamesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListFlamesResponse& out);
inline bool operator==(const ::tokuly::ask::v1::ListFlamesResponse& a, const ::tokuly::ask::v1::ListFlamesResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::ListFlamesResponse& a, const ::tokuly::ask::v1::ListFlamesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListFriendPromptsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListFriendPromptsRequest& out);
inline bool operator==(const ::tokuly::ask::v1::ListFriendPromptsRequest& a, const ::tokuly::ask::v1::ListFriendPromptsRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::ListFriendPromptsRequest& a, const ::tokuly::ask::v1::ListFriendPromptsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListFriendPromptsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListFriendPromptsResponse& out);
inline bool operator==(const ::tokuly::ask::v1::ListFriendPromptsResponse& a, const ::tokuly::ask::v1::ListFriendPromptsResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::ListFriendPromptsResponse& a, const ::tokuly::ask::v1::ListFriendPromptsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListInboxRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListInboxRequest& out);
inline bool operator==(const ::tokuly::ask::v1::ListInboxRequest& a, const ::tokuly::ask::v1::ListInboxRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::ListInboxRequest& a, const ::tokuly::ask::v1::ListInboxRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListInboxResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListInboxResponse& out);
inline bool operator==(const ::tokuly::ask::v1::ListInboxResponse& a, const ::tokuly::ask::v1::ListInboxResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::ListInboxResponse& a, const ::tokuly::ask::v1::ListInboxResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPollQuestionsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPollQuestionsRequest& out);
inline bool operator==(const ::tokuly::ask::v1::ListPollQuestionsRequest& a, const ::tokuly::ask::v1::ListPollQuestionsRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::ListPollQuestionsRequest& a, const ::tokuly::ask::v1::ListPollQuestionsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPollQuestionsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPollQuestionsResponse& out);
inline bool operator==(const ::tokuly::ask::v1::ListPollQuestionsResponse& a, const ::tokuly::ask::v1::ListPollQuestionsResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::ListPollQuestionsResponse& a, const ::tokuly::ask::v1::ListPollQuestionsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPromptResponsesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPromptResponsesRequest& out);
inline bool operator==(const ::tokuly::ask::v1::ListPromptResponsesRequest& a, const ::tokuly::ask::v1::ListPromptResponsesRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::ListPromptResponsesRequest& a, const ::tokuly::ask::v1::ListPromptResponsesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPromptResponsesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPromptResponsesResponse& out);
inline bool operator==(const ::tokuly::ask::v1::ListPromptResponsesResponse& a, const ::tokuly::ask::v1::ListPromptResponsesResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::ListPromptResponsesResponse& a, const ::tokuly::ask::v1::ListPromptResponsesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPromptsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPromptsRequest& out);
inline bool operator==(const ::tokuly::ask::v1::ListPromptsRequest& a, const ::tokuly::ask::v1::ListPromptsRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::ListPromptsRequest& a, const ::tokuly::ask::v1::ListPromptsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPromptsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPromptsResponse& out);
inline bool operator==(const ::tokuly::ask::v1::ListPromptsResponse& a, const ::tokuly::ask::v1::ListPromptsResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::ListPromptsResponse& a, const ::tokuly::ask::v1::ListPromptsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPublishedResponsesRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPublishedResponsesRequest& out);
inline bool operator==(const ::tokuly::ask::v1::ListPublishedResponsesRequest& a, const ::tokuly::ask::v1::ListPublishedResponsesRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::ListPublishedResponsesRequest& a, const ::tokuly::ask::v1::ListPublishedResponsesRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPublishedResponsesResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPublishedResponsesResponse& out);
inline bool operator==(const ::tokuly::ask::v1::ListPublishedResponsesResponse& a, const ::tokuly::ask::v1::ListPublishedResponsesResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::ListPublishedResponsesResponse& a, const ::tokuly::ask::v1::ListPublishedResponsesResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListSenderBlocksRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListSenderBlocksRequest& out);
inline bool operator==(const ::tokuly::ask::v1::ListSenderBlocksRequest& a, const ::tokuly::ask::v1::ListSenderBlocksRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::ListSenderBlocksRequest& a, const ::tokuly::ask::v1::ListSenderBlocksRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListSenderBlocksResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListSenderBlocksResponse& out);
inline bool operator==(const ::tokuly::ask::v1::ListSenderBlocksResponse& a, const ::tokuly::ask::v1::ListSenderBlocksResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::ListSenderBlocksResponse& a, const ::tokuly::ask::v1::ListSenderBlocksResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::MarkFlamesSeenRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::MarkFlamesSeenRequest& out);
inline bool operator==(const ::tokuly::ask::v1::MarkFlamesSeenRequest& a, const ::tokuly::ask::v1::MarkFlamesSeenRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::MarkFlamesSeenRequest& a, const ::tokuly::ask::v1::MarkFlamesSeenRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::MarkFlamesSeenResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::MarkFlamesSeenResponse& out);
inline bool operator==(const ::tokuly::ask::v1::MarkFlamesSeenResponse& a, const ::tokuly::ask::v1::MarkFlamesSeenResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::MarkFlamesSeenResponse& a, const ::tokuly::ask::v1::MarkFlamesSeenResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::MarkQuestionsReadRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::MarkQuestionsReadRequest& out);
inline bool operator==(const ::tokuly::ask::v1::MarkQuestionsReadRequest& a, const ::tokuly::ask::v1::MarkQuestionsReadRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::MarkQuestionsReadRequest& a, const ::tokuly::ask::v1::MarkQuestionsReadRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::MarkQuestionsReadResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::MarkQuestionsReadResponse& out);
inline bool operator==(const ::tokuly::ask::v1::MarkQuestionsReadResponse& a, const ::tokuly::ask::v1::MarkQuestionsReadResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::MarkQuestionsReadResponse& a, const ::tokuly::ask::v1::MarkQuestionsReadResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::MoveQuestionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::MoveQuestionRequest& out);
inline bool operator==(const ::tokuly::ask::v1::MoveQuestionRequest& a, const ::tokuly::ask::v1::MoveQuestionRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::MoveQuestionRequest& a, const ::tokuly::ask::v1::MoveQuestionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::MoveQuestionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::MoveQuestionResponse& out);
inline bool operator==(const ::tokuly::ask::v1::MoveQuestionResponse& a, const ::tokuly::ask::v1::MoveQuestionResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::MoveQuestionResponse& a, const ::tokuly::ask::v1::MoveQuestionResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::MutedWords& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::MutedWords& out);
inline bool operator==(const ::tokuly::ask::v1::MutedWords& a, const ::tokuly::ask::v1::MutedWords& b);
inline bool operator!=(const ::tokuly::ask::v1::MutedWords& a, const ::tokuly::ask::v1::MutedWords& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Poll& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Poll& out);
inline bool operator==(const ::tokuly::ask::v1::Poll& a, const ::tokuly::ask::v1::Poll& b);
inline bool operator!=(const ::tokuly::ask::v1::Poll& a, const ::tokuly::ask::v1::Poll& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::PollQuestion& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::PollQuestion& out);
inline bool operator==(const ::tokuly::ask::v1::PollQuestion& a, const ::tokuly::ask::v1::PollQuestion& b);
inline bool operator!=(const ::tokuly::ask::v1::PollQuestion& a, const ::tokuly::ask::v1::PollQuestion& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::PollQuestionEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::PollQuestionEntry& out);
inline bool operator==(const ::tokuly::ask::v1::PollQuestionEntry& a, const ::tokuly::ask::v1::PollQuestionEntry& b);
inline bool operator!=(const ::tokuly::ask::v1::PollQuestionEntry& a, const ::tokuly::ask::v1::PollQuestionEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Prompt& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Prompt& out);
inline bool operator==(const ::tokuly::ask::v1::Prompt& a, const ::tokuly::ask::v1::Prompt& b);
inline bool operator!=(const ::tokuly::ask::v1::Prompt& a, const ::tokuly::ask::v1::Prompt& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::PromptResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::PromptResponse& out);
inline bool operator==(const ::tokuly::ask::v1::PromptResponse& a, const ::tokuly::ask::v1::PromptResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::PromptResponse& a, const ::tokuly::ask::v1::PromptResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::PromptResponseReceived& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::PromptResponseReceived& out);
inline bool operator==(const ::tokuly::ask::v1::PromptResponseReceived& a, const ::tokuly::ask::v1::PromptResponseReceived& b);
inline bool operator!=(const ::tokuly::ask::v1::PromptResponseReceived& a, const ::tokuly::ask::v1::PromptResponseReceived& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Question& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Question& out);
inline bool operator==(const ::tokuly::ask::v1::Question& a, const ::tokuly::ask::v1::Question& b);
inline bool operator!=(const ::tokuly::ask::v1::Question& a, const ::tokuly::ask::v1::Question& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::QuestionAnswered& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::QuestionAnswered& out);
inline bool operator==(const ::tokuly::ask::v1::QuestionAnswered& a, const ::tokuly::ask::v1::QuestionAnswered& b);
inline bool operator!=(const ::tokuly::ask::v1::QuestionAnswered& a, const ::tokuly::ask::v1::QuestionAnswered& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::QuestionBox& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::QuestionBox& out);
inline bool operator==(const ::tokuly::ask::v1::QuestionBox& a, const ::tokuly::ask::v1::QuestionBox& b);
inline bool operator!=(const ::tokuly::ask::v1::QuestionBox& a, const ::tokuly::ask::v1::QuestionBox& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::QuestionCount& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::QuestionCount& out);
inline bool operator==(const ::tokuly::ask::v1::QuestionCount& a, const ::tokuly::ask::v1::QuestionCount& b);
inline bool operator!=(const ::tokuly::ask::v1::QuestionCount& a, const ::tokuly::ask::v1::QuestionCount& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::QuestionReceived& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::QuestionReceived& out);
inline bool operator==(const ::tokuly::ask::v1::QuestionReceived& a, const ::tokuly::ask::v1::QuestionReceived& b);
inline bool operator!=(const ::tokuly::ask::v1::QuestionReceived& a, const ::tokuly::ask::v1::QuestionReceived& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ReleaseResponseRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ReleaseResponseRequest& out);
inline bool operator==(const ::tokuly::ask::v1::ReleaseResponseRequest& a, const ::tokuly::ask::v1::ReleaseResponseRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::ReleaseResponseRequest& a, const ::tokuly::ask::v1::ReleaseResponseRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ReleaseResponseResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ReleaseResponseResponse& out);
inline bool operator==(const ::tokuly::ask::v1::ReleaseResponseResponse& a, const ::tokuly::ask::v1::ReleaseResponseResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::ReleaseResponseResponse& a, const ::tokuly::ask::v1::ReleaseResponseResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::RespondToPromptRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::RespondToPromptRequest& out);
inline bool operator==(const ::tokuly::ask::v1::RespondToPromptRequest& a, const ::tokuly::ask::v1::RespondToPromptRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::RespondToPromptRequest& a, const ::tokuly::ask::v1::RespondToPromptRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::RespondToPromptResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::RespondToPromptResponse& out);
inline bool operator==(const ::tokuly::ask::v1::RespondToPromptResponse& a, const ::tokuly::ask::v1::RespondToPromptResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::RespondToPromptResponse& a, const ::tokuly::ask::v1::RespondToPromptResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Round& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Round& out);
inline bool operator==(const ::tokuly::ask::v1::Round& a, const ::tokuly::ask::v1::Round& b);
inline bool operator!=(const ::tokuly::ask::v1::Round& a, const ::tokuly::ask::v1::Round& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SenderBlock& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SenderBlock& out);
inline bool operator==(const ::tokuly::ask::v1::SenderBlock& a, const ::tokuly::ask::v1::SenderBlock& b);
inline bool operator!=(const ::tokuly::ask::v1::SenderBlock& a, const ::tokuly::ask::v1::SenderBlock& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SenderRecord& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SenderRecord& out);
inline bool operator==(const ::tokuly::ask::v1::SenderRecord& a, const ::tokuly::ask::v1::SenderRecord& b);
inline bool operator!=(const ::tokuly::ask::v1::SenderRecord& a, const ::tokuly::ask::v1::SenderRecord& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SetPollQuestionEnabledRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SetPollQuestionEnabledRequest& out);
inline bool operator==(const ::tokuly::ask::v1::SetPollQuestionEnabledRequest& a, const ::tokuly::ask::v1::SetPollQuestionEnabledRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::SetPollQuestionEnabledRequest& a, const ::tokuly::ask::v1::SetPollQuestionEnabledRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SetPollQuestionEnabledResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SetPollQuestionEnabledResponse& out);
inline bool operator==(const ::tokuly::ask::v1::SetPollQuestionEnabledResponse& a, const ::tokuly::ask::v1::SetPollQuestionEnabledResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::SetPollQuestionEnabledResponse& a, const ::tokuly::ask::v1::SetPollQuestionEnabledResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SetResponsePublishedRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SetResponsePublishedRequest& out);
inline bool operator==(const ::tokuly::ask::v1::SetResponsePublishedRequest& a, const ::tokuly::ask::v1::SetResponsePublishedRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::SetResponsePublishedRequest& a, const ::tokuly::ask::v1::SetResponsePublishedRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SetResponsePublishedResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SetResponsePublishedResponse& out);
inline bool operator==(const ::tokuly::ask::v1::SetResponsePublishedResponse& a, const ::tokuly::ask::v1::SetResponsePublishedResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::SetResponsePublishedResponse& a, const ::tokuly::ask::v1::SetResponsePublishedResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Settings& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Settings& out);
inline bool operator==(const ::tokuly::ask::v1::Settings& a, const ::tokuly::ask::v1::Settings& b);
inline bool operator!=(const ::tokuly::ask::v1::Settings& a, const ::tokuly::ask::v1::Settings& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ShufflePollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ShufflePollRequest& out);
inline bool operator==(const ::tokuly::ask::v1::ShufflePollRequest& a, const ::tokuly::ask::v1::ShufflePollRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::ShufflePollRequest& a, const ::tokuly::ask::v1::ShufflePollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ShufflePollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ShufflePollResponse& out);
inline bool operator==(const ::tokuly::ask::v1::ShufflePollResponse& a, const ::tokuly::ask::v1::ShufflePollResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::ShufflePollResponse& a, const ::tokuly::ask::v1::ShufflePollResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SkipPollRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SkipPollRequest& out);
inline bool operator==(const ::tokuly::ask::v1::SkipPollRequest& a, const ::tokuly::ask::v1::SkipPollRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::SkipPollRequest& a, const ::tokuly::ask::v1::SkipPollRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SkipPollResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SkipPollResponse& out);
inline bool operator==(const ::tokuly::ask::v1::SkipPollResponse& a, const ::tokuly::ask::v1::SkipPollResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::SkipPollResponse& a, const ::tokuly::ask::v1::SkipPollResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::TopFlameEntry& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::TopFlameEntry& out);
inline bool operator==(const ::tokuly::ask::v1::TopFlameEntry& a, const ::tokuly::ask::v1::TopFlameEntry& b);
inline bool operator!=(const ::tokuly::ask::v1::TopFlameEntry& a, const ::tokuly::ask::v1::TopFlameEntry& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::UnblockSenderRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::UnblockSenderRequest& out);
inline bool operator==(const ::tokuly::ask::v1::UnblockSenderRequest& a, const ::tokuly::ask::v1::UnblockSenderRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::UnblockSenderRequest& a, const ::tokuly::ask::v1::UnblockSenderRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::UnblockSenderResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::UnblockSenderResponse& out);
inline bool operator==(const ::tokuly::ask::v1::UnblockSenderResponse& a, const ::tokuly::ask::v1::UnblockSenderResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::UnblockSenderResponse& a, const ::tokuly::ask::v1::UnblockSenderResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::UpdateAnswerRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::UpdateAnswerRequest& out);
inline bool operator==(const ::tokuly::ask::v1::UpdateAnswerRequest& a, const ::tokuly::ask::v1::UpdateAnswerRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::UpdateAnswerRequest& a, const ::tokuly::ask::v1::UpdateAnswerRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::UpdateAnswerResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::UpdateAnswerResponse& out);
inline bool operator==(const ::tokuly::ask::v1::UpdateAnswerResponse& a, const ::tokuly::ask::v1::UpdateAnswerResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::UpdateAnswerResponse& a, const ::tokuly::ask::v1::UpdateAnswerResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::UpdateSettingsRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::UpdateSettingsRequest& out);
inline bool operator==(const ::tokuly::ask::v1::UpdateSettingsRequest& a, const ::tokuly::ask::v1::UpdateSettingsRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::UpdateSettingsRequest& a, const ::tokuly::ask::v1::UpdateSettingsRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::UpdateSettingsResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::UpdateSettingsResponse& out);
inline bool operator==(const ::tokuly::ask::v1::UpdateSettingsResponse& a, const ::tokuly::ask::v1::UpdateSettingsResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::UpdateSettingsResponse& a, const ::tokuly::ask::v1::UpdateSettingsResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::VoteRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::VoteRequest& out);
inline bool operator==(const ::tokuly::ask::v1::VoteRequest& a, const ::tokuly::ask::v1::VoteRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::VoteRequest& a, const ::tokuly::ask::v1::VoteRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::VoteResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::VoteResponse& out);
inline bool operator==(const ::tokuly::ask::v1::VoteResponse& a, const ::tokuly::ask::v1::VoteResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::VoteResponse& a, const ::tokuly::ask::v1::VoteResponse& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::WithdrawQuestionRequest& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::WithdrawQuestionRequest& out);
inline bool operator==(const ::tokuly::ask::v1::WithdrawQuestionRequest& a, const ::tokuly::ask::v1::WithdrawQuestionRequest& b);
inline bool operator!=(const ::tokuly::ask::v1::WithdrawQuestionRequest& a, const ::tokuly::ask::v1::WithdrawQuestionRequest& b);
inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::WithdrawQuestionResponse& value);
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::WithdrawQuestionResponse& out);
inline bool operator==(const ::tokuly::ask::v1::WithdrawQuestionResponse& a, const ::tokuly::ask::v1::WithdrawQuestionResponse& b);
inline bool operator!=(const ::tokuly::ask::v1::WithdrawQuestionResponse& a, const ::tokuly::ask::v1::WithdrawQuestionResponse& b);

inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::AnswerAudience value) {
  switch (value) {
    case ::tokuly::ask::v1::AnswerAudience::ANSWER_AUDIENCE_UNSPECIFIED: return ::tokuly::Json("ANSWER_AUDIENCE_UNSPECIFIED");
    case ::tokuly::ask::v1::AnswerAudience::ANSWER_AUDIENCE_PUBLIC: return ::tokuly::Json("ANSWER_AUDIENCE_PUBLIC");
    case ::tokuly::ask::v1::AnswerAudience::ANSWER_AUDIENCE_FRIENDS: return ::tokuly::Json("ANSWER_AUDIENCE_FRIENDS");
    case ::tokuly::ask::v1::AnswerAudience::ANSWER_AUDIENCE_PRIVATE: return ::tokuly::Json("ANSWER_AUDIENCE_PRIVATE");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AnswerAudience& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ANSWER_AUDIENCE_UNSPECIFIED") { out = ::tokuly::ask::v1::AnswerAudience::ANSWER_AUDIENCE_UNSPECIFIED; return; }
    if (name == "ANSWER_AUDIENCE_PUBLIC") { out = ::tokuly::ask::v1::AnswerAudience::ANSWER_AUDIENCE_PUBLIC; return; }
    if (name == "ANSWER_AUDIENCE_FRIENDS") { out = ::tokuly::ask::v1::AnswerAudience::ANSWER_AUDIENCE_FRIENDS; return; }
    if (name == "ANSWER_AUDIENCE_PRIVATE") { out = ::tokuly::ask::v1::AnswerAudience::ANSWER_AUDIENCE_PRIVATE; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::ask::v1::AnswerAudience>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::AskerAudience value) {
  switch (value) {
    case ::tokuly::ask::v1::AskerAudience::ASKER_AUDIENCE_UNSPECIFIED: return ::tokuly::Json("ASKER_AUDIENCE_UNSPECIFIED");
    case ::tokuly::ask::v1::AskerAudience::ASKER_AUDIENCE_SIGNED_IN: return ::tokuly::Json("ASKER_AUDIENCE_SIGNED_IN");
    case ::tokuly::ask::v1::AskerAudience::ASKER_AUDIENCE_FRIENDS: return ::tokuly::Json("ASKER_AUDIENCE_FRIENDS");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AskerAudience& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ASKER_AUDIENCE_UNSPECIFIED") { out = ::tokuly::ask::v1::AskerAudience::ASKER_AUDIENCE_UNSPECIFIED; return; }
    if (name == "ASKER_AUDIENCE_SIGNED_IN") { out = ::tokuly::ask::v1::AskerAudience::ASKER_AUDIENCE_SIGNED_IN; return; }
    if (name == "ASKER_AUDIENCE_FRIENDS") { out = ::tokuly::ask::v1::AskerAudience::ASKER_AUDIENCE_FRIENDS; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::ask::v1::AskerAudience>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::BlockSource value) {
  switch (value) {
    case ::tokuly::ask::v1::BlockSource::BLOCK_SOURCE_UNSPECIFIED: return ::tokuly::Json("BLOCK_SOURCE_UNSPECIFIED");
    case ::tokuly::ask::v1::BlockSource::BLOCK_SOURCE_QUESTION: return ::tokuly::Json("BLOCK_SOURCE_QUESTION");
    case ::tokuly::ask::v1::BlockSource::BLOCK_SOURCE_PROMPT_RESPONSE: return ::tokuly::Json("BLOCK_SOURCE_PROMPT_RESPONSE");
    case ::tokuly::ask::v1::BlockSource::BLOCK_SOURCE_FLAME: return ::tokuly::Json("BLOCK_SOURCE_FLAME");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::BlockSource& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "BLOCK_SOURCE_UNSPECIFIED") { out = ::tokuly::ask::v1::BlockSource::BLOCK_SOURCE_UNSPECIFIED; return; }
    if (name == "BLOCK_SOURCE_QUESTION") { out = ::tokuly::ask::v1::BlockSource::BLOCK_SOURCE_QUESTION; return; }
    if (name == "BLOCK_SOURCE_PROMPT_RESPONSE") { out = ::tokuly::ask::v1::BlockSource::BLOCK_SOURCE_PROMPT_RESPONSE; return; }
    if (name == "BLOCK_SOURCE_FLAME") { out = ::tokuly::ask::v1::BlockSource::BLOCK_SOURCE_FLAME; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::ask::v1::BlockSource>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::HintKind value) {
  switch (value) {
    case ::tokuly::ask::v1::HintKind::HINT_KIND_UNSPECIFIED: return ::tokuly::Json("HINT_KIND_UNSPECIFIED");
    case ::tokuly::ask::v1::HintKind::HINT_KIND_INITIAL: return ::tokuly::Json("HINT_KIND_INITIAL");
    case ::tokuly::ask::v1::HintKind::HINT_KIND_SCHOOL: return ::tokuly::Json("HINT_KIND_SCHOOL");
    case ::tokuly::ask::v1::HintKind::HINT_KIND_FRIEND_MONTHS: return ::tokuly::Json("HINT_KIND_FRIEND_MONTHS");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::HintKind& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "HINT_KIND_UNSPECIFIED") { out = ::tokuly::ask::v1::HintKind::HINT_KIND_UNSPECIFIED; return; }
    if (name == "HINT_KIND_INITIAL") { out = ::tokuly::ask::v1::HintKind::HINT_KIND_INITIAL; return; }
    if (name == "HINT_KIND_SCHOOL") { out = ::tokuly::ask::v1::HintKind::HINT_KIND_SCHOOL; return; }
    if (name == "HINT_KIND_FRIEND_MONTHS") { out = ::tokuly::ask::v1::HintKind::HINT_KIND_FRIEND_MONTHS; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::ask::v1::HintKind>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::QuestionFolder value) {
  switch (value) {
    case ::tokuly::ask::v1::QuestionFolder::QUESTION_FOLDER_UNSPECIFIED: return ::tokuly::Json("QUESTION_FOLDER_UNSPECIFIED");
    case ::tokuly::ask::v1::QuestionFolder::QUESTION_FOLDER_INBOX: return ::tokuly::Json("QUESTION_FOLDER_INBOX");
    case ::tokuly::ask::v1::QuestionFolder::QUESTION_FOLDER_ANSWERED: return ::tokuly::Json("QUESTION_FOLDER_ANSWERED");
    case ::tokuly::ask::v1::QuestionFolder::QUESTION_FOLDER_ARCHIVED: return ::tokuly::Json("QUESTION_FOLDER_ARCHIVED");
    case ::tokuly::ask::v1::QuestionFolder::QUESTION_FOLDER_FILTERED: return ::tokuly::Json("QUESTION_FOLDER_FILTERED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::QuestionFolder& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "QUESTION_FOLDER_UNSPECIFIED") { out = ::tokuly::ask::v1::QuestionFolder::QUESTION_FOLDER_UNSPECIFIED; return; }
    if (name == "QUESTION_FOLDER_INBOX") { out = ::tokuly::ask::v1::QuestionFolder::QUESTION_FOLDER_INBOX; return; }
    if (name == "QUESTION_FOLDER_ANSWERED") { out = ::tokuly::ask::v1::QuestionFolder::QUESTION_FOLDER_ANSWERED; return; }
    if (name == "QUESTION_FOLDER_ARCHIVED") { out = ::tokuly::ask::v1::QuestionFolder::QUESTION_FOLDER_ARCHIVED; return; }
    if (name == "QUESTION_FOLDER_FILTERED") { out = ::tokuly::ask::v1::QuestionFolder::QUESTION_FOLDER_FILTERED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::ask::v1::QuestionFolder>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::ResponseFilter value) {
  switch (value) {
    case ::tokuly::ask::v1::ResponseFilter::RESPONSE_FILTER_UNSPECIFIED: return ::tokuly::Json("RESPONSE_FILTER_UNSPECIFIED");
    case ::tokuly::ask::v1::ResponseFilter::RESPONSE_FILTER_RECEIVED: return ::tokuly::Json("RESPONSE_FILTER_RECEIVED");
    case ::tokuly::ask::v1::ResponseFilter::RESPONSE_FILTER_PUBLISHED: return ::tokuly::Json("RESPONSE_FILTER_PUBLISHED");
    case ::tokuly::ask::v1::ResponseFilter::RESPONSE_FILTER_HELD: return ::tokuly::Json("RESPONSE_FILTER_HELD");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ResponseFilter& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "RESPONSE_FILTER_UNSPECIFIED") { out = ::tokuly::ask::v1::ResponseFilter::RESPONSE_FILTER_UNSPECIFIED; return; }
    if (name == "RESPONSE_FILTER_RECEIVED") { out = ::tokuly::ask::v1::ResponseFilter::RESPONSE_FILTER_RECEIVED; return; }
    if (name == "RESPONSE_FILTER_PUBLISHED") { out = ::tokuly::ask::v1::ResponseFilter::RESPONSE_FILTER_PUBLISHED; return; }
    if (name == "RESPONSE_FILTER_HELD") { out = ::tokuly::ask::v1::ResponseFilter::RESPONSE_FILTER_HELD; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::ask::v1::ResponseFilter>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::RoundState value) {
  switch (value) {
    case ::tokuly::ask::v1::RoundState::ROUND_STATE_UNSPECIFIED: return ::tokuly::Json("ROUND_STATE_UNSPECIFIED");
    case ::tokuly::ask::v1::RoundState::ROUND_STATE_ACTIVE: return ::tokuly::Json("ROUND_STATE_ACTIVE");
    case ::tokuly::ask::v1::RoundState::ROUND_STATE_COOLDOWN: return ::tokuly::Json("ROUND_STATE_COOLDOWN");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::RoundState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "ROUND_STATE_UNSPECIFIED") { out = ::tokuly::ask::v1::RoundState::ROUND_STATE_UNSPECIFIED; return; }
    if (name == "ROUND_STATE_ACTIVE") { out = ::tokuly::ask::v1::RoundState::ROUND_STATE_ACTIVE; return; }
    if (name == "ROUND_STATE_COOLDOWN") { out = ::tokuly::ask::v1::RoundState::ROUND_STATE_COOLDOWN; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::ask::v1::RoundState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(::tokuly::ask::v1::SentState value) {
  switch (value) {
    case ::tokuly::ask::v1::SentState::SENT_STATE_UNSPECIFIED: return ::tokuly::Json("SENT_STATE_UNSPECIFIED");
    case ::tokuly::ask::v1::SentState::SENT_STATE_WAITING: return ::tokuly::Json("SENT_STATE_WAITING");
    case ::tokuly::ask::v1::SentState::SENT_STATE_ANSWERED: return ::tokuly::Json("SENT_STATE_ANSWERED");
    default: break;
  }
  return ::tokuly::Json(static_cast<int64_t>(value));
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SentState& out) {
  if (json.is_string()) {
    const std::string& name = json.as_string();
    if (name == "SENT_STATE_UNSPECIFIED") { out = ::tokuly::ask::v1::SentState::SENT_STATE_UNSPECIFIED; return; }
    if (name == "SENT_STATE_WAITING") { out = ::tokuly::ask::v1::SentState::SENT_STATE_WAITING; return; }
    if (name == "SENT_STATE_ANSWERED") { out = ::tokuly::ask::v1::SentState::SENT_STATE_ANSWERED; return; }
    throw ::tokuly::JsonError("unknown enum name: " + name);
  }
  if (!json.is_number()) throw ::tokuly::JsonError("expected enum");
  out = static_cast<::tokuly::ask::v1::SentState>(json.as_int());
}

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::AddPollQuestionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.text) obj["text"] = toJsonValue(*value.text);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AddPollQuestionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::ask::v1::AddPollQuestionRequest& a, const ::tokuly::ask::v1::AddPollQuestionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::AddPollQuestionRequest& a, const ::tokuly::ask::v1::AddPollQuestionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::AddPollQuestionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.question) obj["question"] = toJsonValue(*value.question);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AddPollQuestionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
}
inline bool operator==(const ::tokuly::ask::v1::AddPollQuestionResponse& a, const ::tokuly::ask::v1::AddPollQuestionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::AddPollQuestionResponse& a, const ::tokuly::ask::v1::AddPollQuestionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Answer& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (value.stamp) obj["stamp"] = toJsonValue(*value.stamp);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (value.answered_at.seconds != 0 || value.answered_at.nanos != 0) obj["answeredAt"] = toJsonValue(value.answered_at);
  if (value.edited_at.seconds != 0 || value.edited_at.nanos != 0) obj["editedAt"] = toJsonValue(value.edited_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Answer& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("stamp")) fromJsonValue(json["stamp"], out.stamp);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("answeredAt")) fromJsonValue(json["answeredAt"], out.answered_at);
  if (json.contains("editedAt")) fromJsonValue(json["editedAt"], out.edited_at);
}
inline bool operator==(const ::tokuly::ask::v1::Answer& a, const ::tokuly::ask::v1::Answer& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::Answer& a, const ::tokuly::ask::v1::Answer& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::AnswerQuestionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.question_id.empty()) obj["questionId"] = toJsonValue(value.question_id);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.image_asset_id.empty()) obj["imageAssetId"] = toJsonValue(value.image_asset_id);
  if (!value.stamp_id.empty()) obj["stampId"] = toJsonValue(value.stamp_id);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AnswerQuestionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questionId")) fromJsonValue(json["questionId"], out.question_id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("imageAssetId")) fromJsonValue(json["imageAssetId"], out.image_asset_id);
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
}
inline bool operator==(const ::tokuly::ask::v1::AnswerQuestionRequest& a, const ::tokuly::ask::v1::AnswerQuestionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::AnswerQuestionRequest& a, const ::tokuly::ask::v1::AnswerQuestionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::AnswerQuestionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.question) obj["question"] = toJsonValue(*value.question);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AnswerQuestionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
}
inline bool operator==(const ::tokuly::ask::v1::AnswerQuestionResponse& a, const ::tokuly::ask::v1::AnswerQuestionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::AnswerQuestionResponse& a, const ::tokuly::ask::v1::AnswerQuestionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::AskEvent& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::ask::v1::AskEvent::Oneof_event_question_received>(&value.event)) {
    if (alt->value) obj["questionReceived"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::ask::v1::AskEvent::Oneof_event_question_answered>(&value.event)) {
    if (alt->value) obj["questionAnswered"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::ask::v1::AskEvent::Oneof_event_flame_received>(&value.event)) {
    if (alt->value) obj["flameReceived"] = toJsonValue(*alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::ask::v1::AskEvent::Oneof_event_prompt_response_received>(&value.event)) {
    if (alt->value) obj["promptResponseReceived"] = toJsonValue(*alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AskEvent& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questionReceived")) {
    auto tmp = std::make_unique<::tokuly::ask::v1::QuestionReceived>();
    fromJsonValue(json["questionReceived"], *tmp);
    out.event = ::tokuly::ask::v1::AskEvent::Oneof_event_question_received{std::move(tmp)};
  }
  if (json.contains("questionAnswered")) {
    auto tmp = std::make_unique<::tokuly::ask::v1::QuestionAnswered>();
    fromJsonValue(json["questionAnswered"], *tmp);
    out.event = ::tokuly::ask::v1::AskEvent::Oneof_event_question_answered{std::move(tmp)};
  }
  if (json.contains("flameReceived")) {
    auto tmp = std::make_unique<::tokuly::ask::v1::FlameReceived>();
    fromJsonValue(json["flameReceived"], *tmp);
    out.event = ::tokuly::ask::v1::AskEvent::Oneof_event_flame_received{std::move(tmp)};
  }
  if (json.contains("promptResponseReceived")) {
    auto tmp = std::make_unique<::tokuly::ask::v1::PromptResponseReceived>();
    fromJsonValue(json["promptResponseReceived"], *tmp);
    out.event = ::tokuly::ask::v1::AskEvent::Oneof_event_prompt_response_received{std::move(tmp)};
  }
}
inline bool operator==(const ::tokuly::ask::v1::AskEvent& a, const ::tokuly::ask::v1::AskEvent& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::AskEvent& a, const ::tokuly::ask::v1::AskEvent& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::AskQuestionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user.empty()) obj["user"] = toJsonValue(value.user);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.signed_ != 0) obj["signed"] = toJsonValue(value.signed_);
  if (!value.image_asset_id.empty()) obj["imageAssetId"] = toJsonValue(value.image_asset_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AskQuestionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("signed")) fromJsonValue(json["signed"], out.signed_);
  if (json.contains("imageAssetId")) fromJsonValue(json["imageAssetId"], out.image_asset_id);
}
inline bool operator==(const ::tokuly::ask::v1::AskQuestionRequest& a, const ::tokuly::ask::v1::AskQuestionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::AskQuestionRequest& a, const ::tokuly::ask::v1::AskQuestionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::AskQuestionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.question) obj["question"] = toJsonValue(*value.question);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::AskQuestionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
}
inline bool operator==(const ::tokuly::ask::v1::AskQuestionResponse& a, const ::tokuly::ask::v1::AskQuestionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::AskQuestionResponse& a, const ::tokuly::ask::v1::AskQuestionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::BlockSenderRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (auto* alt = std::get_if<::tokuly::ask::v1::BlockSenderRequest::Oneof_target_question_id>(&value.target)) {
    obj["questionId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::ask::v1::BlockSenderRequest::Oneof_target_prompt_response_id>(&value.target)) {
    obj["promptResponseId"] = toJsonValue(alt->value);
  }
  if (auto* alt = std::get_if<::tokuly::ask::v1::BlockSenderRequest::Oneof_target_flame_id>(&value.target)) {
    obj["flameId"] = toJsonValue(alt->value);
  }
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::BlockSenderRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questionId")) {
    ::tokuly::ask::v1::BlockSenderRequest::Oneof_target_question_id alt;
    fromJsonValue(json["questionId"], alt.value);
    out.target = std::move(alt);
  }
  if (json.contains("promptResponseId")) {
    ::tokuly::ask::v1::BlockSenderRequest::Oneof_target_prompt_response_id alt;
    fromJsonValue(json["promptResponseId"], alt.value);
    out.target = std::move(alt);
  }
  if (json.contains("flameId")) {
    ::tokuly::ask::v1::BlockSenderRequest::Oneof_target_flame_id alt;
    fromJsonValue(json["flameId"], alt.value);
    out.target = std::move(alt);
  }
}
inline bool operator==(const ::tokuly::ask::v1::BlockSenderRequest& a, const ::tokuly::ask::v1::BlockSenderRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::BlockSenderRequest& a, const ::tokuly::ask::v1::BlockSenderRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::BlockSenderResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.block) obj["block"] = toJsonValue(*value.block);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::BlockSenderResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("block")) fromJsonValue(json["block"], out.block);
}
inline bool operator==(const ::tokuly::ask::v1::BlockSenderResponse& a, const ::tokuly::ask::v1::BlockSenderResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::BlockSenderResponse& a, const ::tokuly::ask::v1::BlockSenderResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::BuyHintRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.flame_id.empty()) obj["flameId"] = toJsonValue(value.flame_id);
  if (!value.idempotency_key.empty()) obj["idempotencyKey"] = toJsonValue(value.idempotency_key);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::BuyHintRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("flameId")) fromJsonValue(json["flameId"], out.flame_id);
  if (json.contains("idempotencyKey")) fromJsonValue(json["idempotencyKey"], out.idempotency_key);
}
inline bool operator==(const ::tokuly::ask::v1::BuyHintRequest& a, const ::tokuly::ask::v1::BuyHintRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::BuyHintRequest& a, const ::tokuly::ask::v1::BuyHintRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::BuyHintResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.flame) obj["flame"] = toJsonValue(*value.flame);
  if (value.hint) obj["hint"] = toJsonValue(*value.hint);
  if (value.coins_spent != 0) obj["coinsSpent"] = toJsonValue(value.coins_spent);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::BuyHintResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("flame")) fromJsonValue(json["flame"], out.flame);
  if (json.contains("hint")) fromJsonValue(json["hint"], out.hint);
  if (json.contains("coinsSpent")) fromJsonValue(json["coinsSpent"], out.coins_spent);
}
inline bool operator==(const ::tokuly::ask::v1::BuyHintResponse& a, const ::tokuly::ask::v1::BuyHintResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::BuyHintResponse& a, const ::tokuly::ask::v1::BuyHintResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ClosePromptRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.prompt_id.empty()) obj["promptId"] = toJsonValue(value.prompt_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ClosePromptRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("promptId")) fromJsonValue(json["promptId"], out.prompt_id);
}
inline bool operator==(const ::tokuly::ask::v1::ClosePromptRequest& a, const ::tokuly::ask::v1::ClosePromptRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ClosePromptRequest& a, const ::tokuly::ask::v1::ClosePromptRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ClosePromptResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.prompt) obj["prompt"] = toJsonValue(*value.prompt);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ClosePromptResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("prompt")) fromJsonValue(json["prompt"], out.prompt);
}
inline bool operator==(const ::tokuly::ask::v1::ClosePromptResponse& a, const ::tokuly::ask::v1::ClosePromptResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ClosePromptResponse& a, const ::tokuly::ask::v1::ClosePromptResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::CreatePromptRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.duration_seconds != 0) obj["durationSeconds"] = toJsonValue(value.duration_seconds);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::CreatePromptRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("durationSeconds")) fromJsonValue(json["durationSeconds"], out.duration_seconds);
}
inline bool operator==(const ::tokuly::ask::v1::CreatePromptRequest& a, const ::tokuly::ask::v1::CreatePromptRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::CreatePromptRequest& a, const ::tokuly::ask::v1::CreatePromptRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::CreatePromptResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.prompt) obj["prompt"] = toJsonValue(*value.prompt);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::CreatePromptResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("prompt")) fromJsonValue(json["prompt"], out.prompt);
}
inline bool operator==(const ::tokuly::ask::v1::CreatePromptResponse& a, const ::tokuly::ask::v1::CreatePromptResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::CreatePromptResponse& a, const ::tokuly::ask::v1::CreatePromptResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeleteAnswerRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.question_id.empty()) obj["questionId"] = toJsonValue(value.question_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeleteAnswerRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questionId")) fromJsonValue(json["questionId"], out.question_id);
}
inline bool operator==(const ::tokuly::ask::v1::DeleteAnswerRequest& a, const ::tokuly::ask::v1::DeleteAnswerRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::DeleteAnswerRequest& a, const ::tokuly::ask::v1::DeleteAnswerRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeleteAnswerResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.question) obj["question"] = toJsonValue(*value.question);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeleteAnswerResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
}
inline bool operator==(const ::tokuly::ask::v1::DeleteAnswerResponse& a, const ::tokuly::ask::v1::DeleteAnswerResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::DeleteAnswerResponse& a, const ::tokuly::ask::v1::DeleteAnswerResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeletePromptRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.prompt_id.empty()) obj["promptId"] = toJsonValue(value.prompt_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeletePromptRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("promptId")) fromJsonValue(json["promptId"], out.prompt_id);
}
inline bool operator==(const ::tokuly::ask::v1::DeletePromptRequest& a, const ::tokuly::ask::v1::DeletePromptRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::DeletePromptRequest& a, const ::tokuly::ask::v1::DeletePromptRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeletePromptResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeletePromptResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::ask::v1::DeletePromptResponse& a, const ::tokuly::ask::v1::DeletePromptResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::DeletePromptResponse& a, const ::tokuly::ask::v1::DeletePromptResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeleteQuestionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.question_id.empty()) obj["questionId"] = toJsonValue(value.question_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeleteQuestionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questionId")) fromJsonValue(json["questionId"], out.question_id);
}
inline bool operator==(const ::tokuly::ask::v1::DeleteQuestionRequest& a, const ::tokuly::ask::v1::DeleteQuestionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::DeleteQuestionRequest& a, const ::tokuly::ask::v1::DeleteQuestionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeleteQuestionResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeleteQuestionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::ask::v1::DeleteQuestionResponse& a, const ::tokuly::ask::v1::DeleteQuestionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::DeleteQuestionResponse& a, const ::tokuly::ask::v1::DeleteQuestionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeleteResponseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.response_id.empty()) obj["responseId"] = toJsonValue(value.response_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeleteResponseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("responseId")) fromJsonValue(json["responseId"], out.response_id);
}
inline bool operator==(const ::tokuly::ask::v1::DeleteResponseRequest& a, const ::tokuly::ask::v1::DeleteResponseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::DeleteResponseRequest& a, const ::tokuly::ask::v1::DeleteResponseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::DeleteResponseResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::DeleteResponseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::ask::v1::DeleteResponseResponse& a, const ::tokuly::ask::v1::DeleteResponseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::DeleteResponseResponse& a, const ::tokuly::ask::v1::DeleteResponseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Flame& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.question) obj["question"] = toJsonValue(*value.question);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.seen != 0) obj["seen"] = toJsonValue(value.seen);
  if (!value.hints.empty()) obj["hints"] = toJsonValue(value.hints);
  if (value.next_hint_price != 0) obj["nextHintPrice"] = toJsonValue(value.next_hint_price);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Flame& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("seen")) fromJsonValue(json["seen"], out.seen);
  if (json.contains("hints")) fromJsonValue(json["hints"], out.hints);
  if (json.contains("nextHintPrice")) fromJsonValue(json["nextHintPrice"], out.next_hint_price);
}
inline bool operator==(const ::tokuly::ask::v1::Flame& a, const ::tokuly::ask::v1::Flame& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::Flame& a, const ::tokuly::ask::v1::Flame& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::FlameReceived& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.flame) obj["flame"] = toJsonValue(*value.flame);
  if (value.unseen != 0) obj["unseen"] = toJsonValue(value.unseen);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::FlameReceived& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("flame")) fromJsonValue(json["flame"], out.flame);
  if (json.contains("unseen")) fromJsonValue(json["unseen"], out.unseen);
}
inline bool operator==(const ::tokuly::ask::v1::FlameReceived& a, const ::tokuly::ask::v1::FlameReceived& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::FlameReceived& a, const ::tokuly::ask::v1::FlameReceived& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::FlameSummary& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.total != 0) obj["total"] = toJsonValue(value.total);
  if (value.unseen != 0) obj["unseen"] = toJsonValue(value.unseen);
  if (value.this_week != 0) obj["thisWeek"] = toJsonValue(value.this_week);
  if (!value.top_questions.empty()) obj["topQuestions"] = toJsonValue(value.top_questions);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::FlameSummary& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("total")) fromJsonValue(json["total"], out.total);
  if (json.contains("unseen")) fromJsonValue(json["unseen"], out.unseen);
  if (json.contains("thisWeek")) fromJsonValue(json["thisWeek"], out.this_week);
  if (json.contains("topQuestions")) fromJsonValue(json["topQuestions"], out.top_questions);
}
inline bool operator==(const ::tokuly::ask::v1::FlameSummary& a, const ::tokuly::ask::v1::FlameSummary& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::FlameSummary& a, const ::tokuly::ask::v1::FlameSummary& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetBoxRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user.empty()) obj["user"] = toJsonValue(value.user);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetBoxRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
}
inline bool operator==(const ::tokuly::ask::v1::GetBoxRequest& a, const ::tokuly::ask::v1::GetBoxRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetBoxRequest& a, const ::tokuly::ask::v1::GetBoxRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetBoxResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.box) obj["box"] = toJsonValue(*value.box);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetBoxResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("box")) fromJsonValue(json["box"], out.box);
}
inline bool operator==(const ::tokuly::ask::v1::GetBoxResponse& a, const ::tokuly::ask::v1::GetBoxResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetBoxResponse& a, const ::tokuly::ask::v1::GetBoxResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetFlameSummaryRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetFlameSummaryRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::ask::v1::GetFlameSummaryRequest& a, const ::tokuly::ask::v1::GetFlameSummaryRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetFlameSummaryRequest& a, const ::tokuly::ask::v1::GetFlameSummaryRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetFlameSummaryResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.summary) obj["summary"] = toJsonValue(*value.summary);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetFlameSummaryResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("summary")) fromJsonValue(json["summary"], out.summary);
}
inline bool operator==(const ::tokuly::ask::v1::GetFlameSummaryResponse& a, const ::tokuly::ask::v1::GetFlameSummaryResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetFlameSummaryResponse& a, const ::tokuly::ask::v1::GetFlameSummaryResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetInboxCountsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetInboxCountsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::ask::v1::GetInboxCountsRequest& a, const ::tokuly::ask::v1::GetInboxCountsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetInboxCountsRequest& a, const ::tokuly::ask::v1::GetInboxCountsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetInboxCountsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.counts) obj["counts"] = toJsonValue(*value.counts);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetInboxCountsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("counts")) fromJsonValue(json["counts"], out.counts);
}
inline bool operator==(const ::tokuly::ask::v1::GetInboxCountsResponse& a, const ::tokuly::ask::v1::GetInboxCountsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetInboxCountsResponse& a, const ::tokuly::ask::v1::GetInboxCountsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetPromptRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.prompt_id.empty()) obj["promptId"] = toJsonValue(value.prompt_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetPromptRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("promptId")) fromJsonValue(json["promptId"], out.prompt_id);
}
inline bool operator==(const ::tokuly::ask::v1::GetPromptRequest& a, const ::tokuly::ask::v1::GetPromptRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetPromptRequest& a, const ::tokuly::ask::v1::GetPromptRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetPromptResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.prompt) obj["prompt"] = toJsonValue(*value.prompt);
  if (!value.responses.empty()) obj["responses"] = toJsonValue(value.responses);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  if (value.my_response) obj["myResponse"] = toJsonValue(*value.my_response);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetPromptResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("prompt")) fromJsonValue(json["prompt"], out.prompt);
  if (json.contains("responses")) fromJsonValue(json["responses"], out.responses);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
  if (json.contains("myResponse")) fromJsonValue(json["myResponse"], out.my_response);
}
inline bool operator==(const ::tokuly::ask::v1::GetPromptResponse& a, const ::tokuly::ask::v1::GetPromptResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetPromptResponse& a, const ::tokuly::ask::v1::GetPromptResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetQuestionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.question_id.empty()) obj["questionId"] = toJsonValue(value.question_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetQuestionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questionId")) fromJsonValue(json["questionId"], out.question_id);
}
inline bool operator==(const ::tokuly::ask::v1::GetQuestionRequest& a, const ::tokuly::ask::v1::GetQuestionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetQuestionRequest& a, const ::tokuly::ask::v1::GetQuestionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetQuestionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.question) obj["question"] = toJsonValue(*value.question);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetQuestionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
}
inline bool operator==(const ::tokuly::ask::v1::GetQuestionResponse& a, const ::tokuly::ask::v1::GetQuestionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetQuestionResponse& a, const ::tokuly::ask::v1::GetQuestionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetRoundRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetRoundRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::ask::v1::GetRoundRequest& a, const ::tokuly::ask::v1::GetRoundRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetRoundRequest& a, const ::tokuly::ask::v1::GetRoundRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetRoundResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.round) obj["round"] = toJsonValue(*value.round);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetRoundResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("round")) fromJsonValue(json["round"], out.round);
}
inline bool operator==(const ::tokuly::ask::v1::GetRoundResponse& a, const ::tokuly::ask::v1::GetRoundResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetRoundResponse& a, const ::tokuly::ask::v1::GetRoundResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetSettingsRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::ask::v1::GetSettingsRequest& a, const ::tokuly::ask::v1::GetSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetSettingsRequest& a, const ::tokuly::ask::v1::GetSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::ask::v1::GetSettingsResponse& a, const ::tokuly::ask::v1::GetSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetSettingsResponse& a, const ::tokuly::ask::v1::GetSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetTopFlamesRequest& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetTopFlamesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::ask::v1::GetTopFlamesRequest& a, const ::tokuly::ask::v1::GetTopFlamesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetTopFlamesRequest& a, const ::tokuly::ask::v1::GetTopFlamesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::GetTopFlamesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.entries.empty()) obj["entries"] = toJsonValue(value.entries);
  if (value.week_start.seconds != 0 || value.week_start.nanos != 0) obj["weekStart"] = toJsonValue(value.week_start);
  if (value.my_count != 0) obj["myCount"] = toJsonValue(value.my_count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::GetTopFlamesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("entries")) fromJsonValue(json["entries"], out.entries);
  if (json.contains("weekStart")) fromJsonValue(json["weekStart"], out.week_start);
  if (json.contains("myCount")) fromJsonValue(json["myCount"], out.my_count);
}
inline bool operator==(const ::tokuly::ask::v1::GetTopFlamesResponse& a, const ::tokuly::ask::v1::GetTopFlamesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::GetTopFlamesResponse& a, const ::tokuly::ask::v1::GetTopFlamesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Hint& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.kind) != 0) obj["kind"] = toJsonValue(value.kind);
  if (value.text) obj["text"] = toJsonValue(*value.text);
  if (!value.value.empty()) obj["value"] = toJsonValue(value.value);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Hint& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("kind")) fromJsonValue(json["kind"], out.kind);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("value")) fromJsonValue(json["value"], out.value);
}
inline bool operator==(const ::tokuly::ask::v1::Hint& a, const ::tokuly::ask::v1::Hint& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::Hint& a, const ::tokuly::ask::v1::Hint& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::InboxCounts& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.unread != 0) obj["unread"] = toJsonValue(value.unread);
  if (value.inbox != 0) obj["inbox"] = toJsonValue(value.inbox);
  if (value.answered != 0) obj["answered"] = toJsonValue(value.answered);
  if (value.archived != 0) obj["archived"] = toJsonValue(value.archived);
  if (value.filtered != 0) obj["filtered"] = toJsonValue(value.filtered);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::InboxCounts& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("unread")) fromJsonValue(json["unread"], out.unread);
  if (json.contains("inbox")) fromJsonValue(json["inbox"], out.inbox);
  if (json.contains("answered")) fromJsonValue(json["answered"], out.answered);
  if (json.contains("archived")) fromJsonValue(json["archived"], out.archived);
  if (json.contains("filtered")) fromJsonValue(json["filtered"], out.filtered);
}
inline bool operator==(const ::tokuly::ask::v1::InboxCounts& a, const ::tokuly::ask::v1::InboxCounts& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::InboxCounts& a, const ::tokuly::ask::v1::InboxCounts& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::InspectFlameRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.flame_id.empty()) obj["flameId"] = toJsonValue(value.flame_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::InspectFlameRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("flameId")) fromJsonValue(json["flameId"], out.flame_id);
}
inline bool operator==(const ::tokuly::ask::v1::InspectFlameRequest& a, const ::tokuly::ask::v1::InspectFlameRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::InspectFlameRequest& a, const ::tokuly::ask::v1::InspectFlameRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::InspectFlameResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.record) obj["record"] = toJsonValue(*value.record);
  if (value.question) obj["question"] = toJsonValue(*value.question);
  if (value.hints_bought != 0) obj["hintsBought"] = toJsonValue(value.hints_bought);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::InspectFlameResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("record")) fromJsonValue(json["record"], out.record);
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
  if (json.contains("hintsBought")) fromJsonValue(json["hintsBought"], out.hints_bought);
}
inline bool operator==(const ::tokuly::ask::v1::InspectFlameResponse& a, const ::tokuly::ask::v1::InspectFlameResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::InspectFlameResponse& a, const ::tokuly::ask::v1::InspectFlameResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::InspectPromptResponseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.response_id.empty()) obj["responseId"] = toJsonValue(value.response_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::InspectPromptResponseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("responseId")) fromJsonValue(json["responseId"], out.response_id);
}
inline bool operator==(const ::tokuly::ask::v1::InspectPromptResponseRequest& a, const ::tokuly::ask::v1::InspectPromptResponseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::InspectPromptResponseRequest& a, const ::tokuly::ask::v1::InspectPromptResponseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::InspectPromptResponseResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.record) obj["record"] = toJsonValue(*value.record);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.prompt_id.empty()) obj["promptId"] = toJsonValue(value.prompt_id);
  if (!value.prompt_text.empty()) obj["promptText"] = toJsonValue(value.prompt_text);
  if (value.published != 0) obj["published"] = toJsonValue(value.published);
  if (value.held != 0) obj["held"] = toJsonValue(value.held);
  if (value.removed_at.seconds != 0 || value.removed_at.nanos != 0) obj["removedAt"] = toJsonValue(value.removed_at);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::InspectPromptResponseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("record")) fromJsonValue(json["record"], out.record);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("promptId")) fromJsonValue(json["promptId"], out.prompt_id);
  if (json.contains("promptText")) fromJsonValue(json["promptText"], out.prompt_text);
  if (json.contains("published")) fromJsonValue(json["published"], out.published);
  if (json.contains("held")) fromJsonValue(json["held"], out.held);
  if (json.contains("removedAt")) fromJsonValue(json["removedAt"], out.removed_at);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
}
inline bool operator==(const ::tokuly::ask::v1::InspectPromptResponseResponse& a, const ::tokuly::ask::v1::InspectPromptResponseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::InspectPromptResponseResponse& a, const ::tokuly::ask::v1::InspectPromptResponseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::InspectQuestionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.question_id.empty()) obj["questionId"] = toJsonValue(value.question_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::InspectQuestionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questionId")) fromJsonValue(json["questionId"], out.question_id);
}
inline bool operator==(const ::tokuly::ask::v1::InspectQuestionRequest& a, const ::tokuly::ask::v1::InspectQuestionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::InspectQuestionRequest& a, const ::tokuly::ask::v1::InspectQuestionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::InspectQuestionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.record) obj["record"] = toJsonValue(*value.record);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (static_cast<int32_t>(value.folder) != 0) obj["folder"] = toJsonValue(value.folder);
  if (value.answer) obj["answer"] = toJsonValue(*value.answer);
  if (value.removed_at.seconds != 0 || value.removed_at.nanos != 0) obj["removedAt"] = toJsonValue(value.removed_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::InspectQuestionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("record")) fromJsonValue(json["record"], out.record);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("folder")) fromJsonValue(json["folder"], out.folder);
  if (json.contains("answer")) fromJsonValue(json["answer"], out.answer);
  if (json.contains("removedAt")) fromJsonValue(json["removedAt"], out.removed_at);
}
inline bool operator==(const ::tokuly::ask::v1::InspectQuestionResponse& a, const ::tokuly::ask::v1::InspectQuestionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::InspectQuestionResponse& a, const ::tokuly::ask::v1::InspectQuestionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListAnswersRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user.empty()) obj["user"] = toJsonValue(value.user);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListAnswersRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListAnswersRequest& a, const ::tokuly::ask::v1::ListAnswersRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListAnswersRequest& a, const ::tokuly::ask::v1::ListAnswersRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListAnswersResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.questions.empty()) obj["questions"] = toJsonValue(value.questions);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListAnswersResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questions")) fromJsonValue(json["questions"], out.questions);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListAnswersResponse& a, const ::tokuly::ask::v1::ListAnswersResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListAnswersResponse& a, const ::tokuly::ask::v1::ListAnswersResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListAskedQuestionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListAskedQuestionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListAskedQuestionsRequest& a, const ::tokuly::ask::v1::ListAskedQuestionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListAskedQuestionsRequest& a, const ::tokuly::ask::v1::ListAskedQuestionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListAskedQuestionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.questions.empty()) obj["questions"] = toJsonValue(value.questions);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListAskedQuestionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questions")) fromJsonValue(json["questions"], out.questions);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListAskedQuestionsResponse& a, const ::tokuly::ask::v1::ListAskedQuestionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListAskedQuestionsResponse& a, const ::tokuly::ask::v1::ListAskedQuestionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListFlamesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListFlamesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListFlamesRequest& a, const ::tokuly::ask::v1::ListFlamesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListFlamesRequest& a, const ::tokuly::ask::v1::ListFlamesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListFlamesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.flames.empty()) obj["flames"] = toJsonValue(value.flames);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListFlamesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("flames")) fromJsonValue(json["flames"], out.flames);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListFlamesResponse& a, const ::tokuly::ask::v1::ListFlamesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListFlamesResponse& a, const ::tokuly::ask::v1::ListFlamesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListFriendPromptsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListFriendPromptsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListFriendPromptsRequest& a, const ::tokuly::ask::v1::ListFriendPromptsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListFriendPromptsRequest& a, const ::tokuly::ask::v1::ListFriendPromptsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListFriendPromptsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.prompts.empty()) obj["prompts"] = toJsonValue(value.prompts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListFriendPromptsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("prompts")) fromJsonValue(json["prompts"], out.prompts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListFriendPromptsResponse& a, const ::tokuly::ask::v1::ListFriendPromptsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListFriendPromptsResponse& a, const ::tokuly::ask::v1::ListFriendPromptsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListInboxRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (static_cast<int32_t>(value.folder) != 0) obj["folder"] = toJsonValue(value.folder);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListInboxRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("folder")) fromJsonValue(json["folder"], out.folder);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListInboxRequest& a, const ::tokuly::ask::v1::ListInboxRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListInboxRequest& a, const ::tokuly::ask::v1::ListInboxRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListInboxResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.questions.empty()) obj["questions"] = toJsonValue(value.questions);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListInboxResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questions")) fromJsonValue(json["questions"], out.questions);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListInboxResponse& a, const ::tokuly::ask::v1::ListInboxResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListInboxResponse& a, const ::tokuly::ask::v1::ListInboxResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPollQuestionsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPollQuestionsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListPollQuestionsRequest& a, const ::tokuly::ask::v1::ListPollQuestionsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListPollQuestionsRequest& a, const ::tokuly::ask::v1::ListPollQuestionsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPollQuestionsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.questions.empty()) obj["questions"] = toJsonValue(value.questions);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPollQuestionsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questions")) fromJsonValue(json["questions"], out.questions);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListPollQuestionsResponse& a, const ::tokuly::ask::v1::ListPollQuestionsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListPollQuestionsResponse& a, const ::tokuly::ask::v1::ListPollQuestionsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPromptResponsesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.prompt_id.empty()) obj["promptId"] = toJsonValue(value.prompt_id);
  if (static_cast<int32_t>(value.filter) != 0) obj["filter"] = toJsonValue(value.filter);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPromptResponsesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("promptId")) fromJsonValue(json["promptId"], out.prompt_id);
  if (json.contains("filter")) fromJsonValue(json["filter"], out.filter);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListPromptResponsesRequest& a, const ::tokuly::ask::v1::ListPromptResponsesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListPromptResponsesRequest& a, const ::tokuly::ask::v1::ListPromptResponsesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPromptResponsesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.responses.empty()) obj["responses"] = toJsonValue(value.responses);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPromptResponsesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("responses")) fromJsonValue(json["responses"], out.responses);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListPromptResponsesResponse& a, const ::tokuly::ask::v1::ListPromptResponsesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListPromptResponsesResponse& a, const ::tokuly::ask::v1::ListPromptResponsesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPromptsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.user.empty()) obj["user"] = toJsonValue(value.user);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPromptsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListPromptsRequest& a, const ::tokuly::ask::v1::ListPromptsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListPromptsRequest& a, const ::tokuly::ask::v1::ListPromptsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPromptsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.prompts.empty()) obj["prompts"] = toJsonValue(value.prompts);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPromptsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("prompts")) fromJsonValue(json["prompts"], out.prompts);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListPromptsResponse& a, const ::tokuly::ask::v1::ListPromptsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListPromptsResponse& a, const ::tokuly::ask::v1::ListPromptsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPublishedResponsesRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.prompt_id.empty()) obj["promptId"] = toJsonValue(value.prompt_id);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPublishedResponsesRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("promptId")) fromJsonValue(json["promptId"], out.prompt_id);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListPublishedResponsesRequest& a, const ::tokuly::ask::v1::ListPublishedResponsesRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListPublishedResponsesRequest& a, const ::tokuly::ask::v1::ListPublishedResponsesRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListPublishedResponsesResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.responses.empty()) obj["responses"] = toJsonValue(value.responses);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListPublishedResponsesResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("responses")) fromJsonValue(json["responses"], out.responses);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListPublishedResponsesResponse& a, const ::tokuly::ask::v1::ListPublishedResponsesResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListPublishedResponsesResponse& a, const ::tokuly::ask::v1::ListPublishedResponsesResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListSenderBlocksRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListSenderBlocksRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListSenderBlocksRequest& a, const ::tokuly::ask::v1::ListSenderBlocksRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListSenderBlocksRequest& a, const ::tokuly::ask::v1::ListSenderBlocksRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ListSenderBlocksResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.blocks.empty()) obj["blocks"] = toJsonValue(value.blocks);
  if (value.page) obj["page"] = toJsonValue(*value.page);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ListSenderBlocksResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("blocks")) fromJsonValue(json["blocks"], out.blocks);
  if (json.contains("page")) fromJsonValue(json["page"], out.page);
}
inline bool operator==(const ::tokuly::ask::v1::ListSenderBlocksResponse& a, const ::tokuly::ask::v1::ListSenderBlocksResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ListSenderBlocksResponse& a, const ::tokuly::ask::v1::ListSenderBlocksResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::MarkFlamesSeenRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.flame_ids.empty()) obj["flameIds"] = toJsonValue(value.flame_ids);
  if (value.all != 0) obj["all"] = toJsonValue(value.all);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::MarkFlamesSeenRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("flameIds")) fromJsonValue(json["flameIds"], out.flame_ids);
  if (json.contains("all")) fromJsonValue(json["all"], out.all);
}
inline bool operator==(const ::tokuly::ask::v1::MarkFlamesSeenRequest& a, const ::tokuly::ask::v1::MarkFlamesSeenRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::MarkFlamesSeenRequest& a, const ::tokuly::ask::v1::MarkFlamesSeenRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::MarkFlamesSeenResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.unseen != 0) obj["unseen"] = toJsonValue(value.unseen);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::MarkFlamesSeenResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("unseen")) fromJsonValue(json["unseen"], out.unseen);
}
inline bool operator==(const ::tokuly::ask::v1::MarkFlamesSeenResponse& a, const ::tokuly::ask::v1::MarkFlamesSeenResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::MarkFlamesSeenResponse& a, const ::tokuly::ask::v1::MarkFlamesSeenResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::MarkQuestionsReadRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.question_ids.empty()) obj["questionIds"] = toJsonValue(value.question_ids);
  if (value.all != 0) obj["all"] = toJsonValue(value.all);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::MarkQuestionsReadRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questionIds")) fromJsonValue(json["questionIds"], out.question_ids);
  if (json.contains("all")) fromJsonValue(json["all"], out.all);
}
inline bool operator==(const ::tokuly::ask::v1::MarkQuestionsReadRequest& a, const ::tokuly::ask::v1::MarkQuestionsReadRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::MarkQuestionsReadRequest& a, const ::tokuly::ask::v1::MarkQuestionsReadRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::MarkQuestionsReadResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.counts) obj["counts"] = toJsonValue(*value.counts);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::MarkQuestionsReadResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("counts")) fromJsonValue(json["counts"], out.counts);
}
inline bool operator==(const ::tokuly::ask::v1::MarkQuestionsReadResponse& a, const ::tokuly::ask::v1::MarkQuestionsReadResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::MarkQuestionsReadResponse& a, const ::tokuly::ask::v1::MarkQuestionsReadResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::MoveQuestionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.question_id.empty()) obj["questionId"] = toJsonValue(value.question_id);
  if (static_cast<int32_t>(value.folder) != 0) obj["folder"] = toJsonValue(value.folder);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::MoveQuestionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questionId")) fromJsonValue(json["questionId"], out.question_id);
  if (json.contains("folder")) fromJsonValue(json["folder"], out.folder);
}
inline bool operator==(const ::tokuly::ask::v1::MoveQuestionRequest& a, const ::tokuly::ask::v1::MoveQuestionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::MoveQuestionRequest& a, const ::tokuly::ask::v1::MoveQuestionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::MoveQuestionResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.question) obj["question"] = toJsonValue(*value.question);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::MoveQuestionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
}
inline bool operator==(const ::tokuly::ask::v1::MoveQuestionResponse& a, const ::tokuly::ask::v1::MoveQuestionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::MoveQuestionResponse& a, const ::tokuly::ask::v1::MoveQuestionResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::MutedWords& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.words.empty()) obj["words"] = toJsonValue(value.words);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::MutedWords& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("words")) fromJsonValue(json["words"], out.words);
}
inline bool operator==(const ::tokuly::ask::v1::MutedWords& a, const ::tokuly::ask::v1::MutedWords& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::MutedWords& a, const ::tokuly::ask::v1::MutedWords& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Poll& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.position != 0) obj["position"] = toJsonValue(value.position);
  if (value.question) obj["question"] = toJsonValue(*value.question);
  if (!value.choices.empty()) obj["choices"] = toJsonValue(value.choices);
  if (value.shuffles_left != 0) obj["shufflesLeft"] = toJsonValue(value.shuffles_left);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Poll& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("position")) fromJsonValue(json["position"], out.position);
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
  if (json.contains("choices")) fromJsonValue(json["choices"], out.choices);
  if (json.contains("shufflesLeft")) fromJsonValue(json["shufflesLeft"], out.shuffles_left);
}
inline bool operator==(const ::tokuly::ask::v1::Poll& a, const ::tokuly::ask::v1::Poll& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::Poll& a, const ::tokuly::ask::v1::Poll& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::PollQuestion& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.text) obj["text"] = toJsonValue(*value.text);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::PollQuestion& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
}
inline bool operator==(const ::tokuly::ask::v1::PollQuestion& a, const ::tokuly::ask::v1::PollQuestion& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::PollQuestion& a, const ::tokuly::ask::v1::PollQuestion& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::PollQuestionEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.question) obj["question"] = toJsonValue(*value.question);
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  if (value.built_in != 0) obj["builtIn"] = toJsonValue(value.built_in);
  if (value.use_count != 0) obj["useCount"] = toJsonValue(value.use_count);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::PollQuestionEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
  if (json.contains("builtIn")) fromJsonValue(json["builtIn"], out.built_in);
  if (json.contains("useCount")) fromJsonValue(json["useCount"], out.use_count);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::ask::v1::PollQuestionEntry& a, const ::tokuly::ask::v1::PollQuestionEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::PollQuestionEntry& a, const ::tokuly::ask::v1::PollQuestionEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Prompt& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.owner) obj["owner"] = toJsonValue(*value.owner);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (!value.emoji.empty()) obj["emoji"] = toJsonValue(value.emoji);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.closes_at.seconds != 0 || value.closes_at.nanos != 0) obj["closesAt"] = toJsonValue(value.closes_at);
  if (value.open != 0) obj["open"] = toJsonValue(value.open);
  if (value.published_count != 0) obj["publishedCount"] = toJsonValue(value.published_count);
  if (value.response_count != 0) obj["responseCount"] = toJsonValue(value.response_count);
  if (value.unseen_count != 0) obj["unseenCount"] = toJsonValue(value.unseen_count);
  if (value.held_count != 0) obj["heldCount"] = toJsonValue(value.held_count);
  if (value.responded != 0) obj["responded"] = toJsonValue(value.responded);
  if (value.can_respond != 0) obj["canRespond"] = toJsonValue(value.can_respond);
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  if (value.anonymous_available != 0) obj["anonymousAvailable"] = toJsonValue(value.anonymous_available);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Prompt& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("emoji")) fromJsonValue(json["emoji"], out.emoji);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("closesAt")) fromJsonValue(json["closesAt"], out.closes_at);
  if (json.contains("open")) fromJsonValue(json["open"], out.open);
  if (json.contains("publishedCount")) fromJsonValue(json["publishedCount"], out.published_count);
  if (json.contains("responseCount")) fromJsonValue(json["responseCount"], out.response_count);
  if (json.contains("unseenCount")) fromJsonValue(json["unseenCount"], out.unseen_count);
  if (json.contains("heldCount")) fromJsonValue(json["heldCount"], out.held_count);
  if (json.contains("responded")) fromJsonValue(json["responded"], out.responded);
  if (json.contains("canRespond")) fromJsonValue(json["canRespond"], out.can_respond);
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
  if (json.contains("anonymousAvailable")) fromJsonValue(json["anonymousAvailable"], out.anonymous_available);
}
inline bool operator==(const ::tokuly::ask::v1::Prompt& a, const ::tokuly::ask::v1::Prompt& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::Prompt& a, const ::tokuly::ask::v1::Prompt& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::PromptResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (!value.prompt_id.empty()) obj["promptId"] = toJsonValue(value.prompt_id);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.anonymous != 0) obj["anonymous"] = toJsonValue(value.anonymous);
  if (value.responder) obj["responder"] = toJsonValue(*value.responder);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.published != 0) obj["published"] = toJsonValue(value.published);
  if (value.published_at.seconds != 0 || value.published_at.nanos != 0) obj["publishedAt"] = toJsonValue(value.published_at);
  if (value.held != 0) obj["held"] = toJsonValue(value.held);
  if (value.seen != 0) obj["seen"] = toJsonValue(value.seen);
  if (value.sent_by_me != 0) obj["sentByMe"] = toJsonValue(value.sent_by_me);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::PromptResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("promptId")) fromJsonValue(json["promptId"], out.prompt_id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("anonymous")) fromJsonValue(json["anonymous"], out.anonymous);
  if (json.contains("responder")) fromJsonValue(json["responder"], out.responder);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("published")) fromJsonValue(json["published"], out.published);
  if (json.contains("publishedAt")) fromJsonValue(json["publishedAt"], out.published_at);
  if (json.contains("held")) fromJsonValue(json["held"], out.held);
  if (json.contains("seen")) fromJsonValue(json["seen"], out.seen);
  if (json.contains("sentByMe")) fromJsonValue(json["sentByMe"], out.sent_by_me);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
}
inline bool operator==(const ::tokuly::ask::v1::PromptResponse& a, const ::tokuly::ask::v1::PromptResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::PromptResponse& a, const ::tokuly::ask::v1::PromptResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::PromptResponseReceived& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.response) obj["response"] = toJsonValue(*value.response);
  if (value.prompt) obj["prompt"] = toJsonValue(*value.prompt);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::PromptResponseReceived& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("response")) fromJsonValue(json["response"], out.response);
  if (json.contains("prompt")) fromJsonValue(json["prompt"], out.prompt);
}
inline bool operator==(const ::tokuly::ask::v1::PromptResponseReceived& a, const ::tokuly::ask::v1::PromptResponseReceived& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::PromptResponseReceived& a, const ::tokuly::ask::v1::PromptResponseReceived& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Question& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (value.owner) obj["owner"] = toJsonValue(*value.owner);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.image) obj["image"] = toJsonValue(*value.image);
  if (value.anonymous != 0) obj["anonymous"] = toJsonValue(value.anonymous);
  if (value.asker) obj["asker"] = toJsonValue(*value.asker);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  if (value.answer) obj["answer"] = toJsonValue(*value.answer);
  if (static_cast<int32_t>(value.folder) != 0) obj["folder"] = toJsonValue(value.folder);
  if (value.read != 0) obj["read"] = toJsonValue(value.read);
  if (value.sent_by_me != 0) obj["sentByMe"] = toJsonValue(value.sent_by_me);
  if (static_cast<int32_t>(value.sent_state) != 0) obj["sentState"] = toJsonValue(value.sent_state);
  if (value.like_count != 0) obj["likeCount"] = toJsonValue(value.like_count);
  if (value.comment_count != 0) obj["commentCount"] = toJsonValue(value.comment_count);
  if (!value.path.empty()) obj["path"] = toJsonValue(value.path);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Question& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("image")) fromJsonValue(json["image"], out.image);
  if (json.contains("anonymous")) fromJsonValue(json["anonymous"], out.anonymous);
  if (json.contains("asker")) fromJsonValue(json["asker"], out.asker);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
  if (json.contains("answer")) fromJsonValue(json["answer"], out.answer);
  if (json.contains("folder")) fromJsonValue(json["folder"], out.folder);
  if (json.contains("read")) fromJsonValue(json["read"], out.read);
  if (json.contains("sentByMe")) fromJsonValue(json["sentByMe"], out.sent_by_me);
  if (json.contains("sentState")) fromJsonValue(json["sentState"], out.sent_state);
  if (json.contains("likeCount")) fromJsonValue(json["likeCount"], out.like_count);
  if (json.contains("commentCount")) fromJsonValue(json["commentCount"], out.comment_count);
  if (json.contains("path")) fromJsonValue(json["path"], out.path);
}
inline bool operator==(const ::tokuly::ask::v1::Question& a, const ::tokuly::ask::v1::Question& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::Question& a, const ::tokuly::ask::v1::Question& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::QuestionAnswered& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.question) obj["question"] = toJsonValue(*value.question);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::QuestionAnswered& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
}
inline bool operator==(const ::tokuly::ask::v1::QuestionAnswered& a, const ::tokuly::ask::v1::QuestionAnswered& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::QuestionAnswered& a, const ::tokuly::ask::v1::QuestionAnswered& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::QuestionBox& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.owner) obj["owner"] = toJsonValue(*value.owner);
  if (value.open != 0) obj["open"] = toJsonValue(value.open);
  if (!value.prompt.empty()) obj["prompt"] = toJsonValue(value.prompt);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (value.allow_signed != 0) obj["allowSigned"] = toJsonValue(value.allow_signed);
  if (value.allow_images != 0) obj["allowImages"] = toJsonValue(value.allow_images);
  if (value.can_ask != 0) obj["canAsk"] = toJsonValue(value.can_ask);
  if (!value.share_url.empty()) obj["shareUrl"] = toJsonValue(value.share_url);
  if (value.answer_count != 0) obj["answerCount"] = toJsonValue(value.answer_count);
  if (value.anonymous_available != 0) obj["anonymousAvailable"] = toJsonValue(value.anonymous_available);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::QuestionBox& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("owner")) fromJsonValue(json["owner"], out.owner);
  if (json.contains("open")) fromJsonValue(json["open"], out.open);
  if (json.contains("prompt")) fromJsonValue(json["prompt"], out.prompt);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("allowSigned")) fromJsonValue(json["allowSigned"], out.allow_signed);
  if (json.contains("allowImages")) fromJsonValue(json["allowImages"], out.allow_images);
  if (json.contains("canAsk")) fromJsonValue(json["canAsk"], out.can_ask);
  if (json.contains("shareUrl")) fromJsonValue(json["shareUrl"], out.share_url);
  if (json.contains("answerCount")) fromJsonValue(json["answerCount"], out.answer_count);
  if (json.contains("anonymousAvailable")) fromJsonValue(json["anonymousAvailable"], out.anonymous_available);
}
inline bool operator==(const ::tokuly::ask::v1::QuestionBox& a, const ::tokuly::ask::v1::QuestionBox& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::QuestionBox& a, const ::tokuly::ask::v1::QuestionBox& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::QuestionCount& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.question) obj["question"] = toJsonValue(*value.question);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::QuestionCount& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
}
inline bool operator==(const ::tokuly::ask::v1::QuestionCount& a, const ::tokuly::ask::v1::QuestionCount& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::QuestionCount& a, const ::tokuly::ask::v1::QuestionCount& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::QuestionReceived& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.question) obj["question"] = toJsonValue(*value.question);
  if (value.counts) obj["counts"] = toJsonValue(*value.counts);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::QuestionReceived& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
  if (json.contains("counts")) fromJsonValue(json["counts"], out.counts);
}
inline bool operator==(const ::tokuly::ask::v1::QuestionReceived& a, const ::tokuly::ask::v1::QuestionReceived& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::QuestionReceived& a, const ::tokuly::ask::v1::QuestionReceived& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ReleaseResponseRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.response_id.empty()) obj["responseId"] = toJsonValue(value.response_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ReleaseResponseRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("responseId")) fromJsonValue(json["responseId"], out.response_id);
}
inline bool operator==(const ::tokuly::ask::v1::ReleaseResponseRequest& a, const ::tokuly::ask::v1::ReleaseResponseRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ReleaseResponseRequest& a, const ::tokuly::ask::v1::ReleaseResponseRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ReleaseResponseResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.response) obj["response"] = toJsonValue(*value.response);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ReleaseResponseResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("response")) fromJsonValue(json["response"], out.response);
}
inline bool operator==(const ::tokuly::ask::v1::ReleaseResponseResponse& a, const ::tokuly::ask::v1::ReleaseResponseResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ReleaseResponseResponse& a, const ::tokuly::ask::v1::ReleaseResponseResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::RespondToPromptRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.prompt_id.empty()) obj["promptId"] = toJsonValue(value.prompt_id);
  if (!value.text.empty()) obj["text"] = toJsonValue(value.text);
  if (value.signed_ != 0) obj["signed"] = toJsonValue(value.signed_);
  if (!value.image_asset_id.empty()) obj["imageAssetId"] = toJsonValue(value.image_asset_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::RespondToPromptRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("promptId")) fromJsonValue(json["promptId"], out.prompt_id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("signed")) fromJsonValue(json["signed"], out.signed_);
  if (json.contains("imageAssetId")) fromJsonValue(json["imageAssetId"], out.image_asset_id);
}
inline bool operator==(const ::tokuly::ask::v1::RespondToPromptRequest& a, const ::tokuly::ask::v1::RespondToPromptRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::RespondToPromptRequest& a, const ::tokuly::ask::v1::RespondToPromptRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::RespondToPromptResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.response) obj["response"] = toJsonValue(*value.response);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::RespondToPromptResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("response")) fromJsonValue(json["response"], out.response);
}
inline bool operator==(const ::tokuly::ask::v1::RespondToPromptResponse& a, const ::tokuly::ask::v1::RespondToPromptResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::RespondToPromptResponse& a, const ::tokuly::ask::v1::RespondToPromptResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Round& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.state) != 0) obj["state"] = toJsonValue(value.state);
  if (value.poll_count != 0) obj["pollCount"] = toJsonValue(value.poll_count);
  if (value.answered_count != 0) obj["answeredCount"] = toJsonValue(value.answered_count);
  if (value.poll) obj["poll"] = toJsonValue(*value.poll);
  if (value.next_round_at.seconds != 0 || value.next_round_at.nanos != 0) obj["nextRoundAt"] = toJsonValue(value.next_round_at);
  if (value.reward_coins != 0) obj["rewardCoins"] = toJsonValue(value.reward_coins);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Round& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("state")) fromJsonValue(json["state"], out.state);
  if (json.contains("pollCount")) fromJsonValue(json["pollCount"], out.poll_count);
  if (json.contains("answeredCount")) fromJsonValue(json["answeredCount"], out.answered_count);
  if (json.contains("poll")) fromJsonValue(json["poll"], out.poll);
  if (json.contains("nextRoundAt")) fromJsonValue(json["nextRoundAt"], out.next_round_at);
  if (json.contains("rewardCoins")) fromJsonValue(json["rewardCoins"], out.reward_coins);
}
inline bool operator==(const ::tokuly::ask::v1::Round& a, const ::tokuly::ask::v1::Round& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::Round& a, const ::tokuly::ask::v1::Round& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SenderBlock& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.id.empty()) obj["id"] = toJsonValue(value.id);
  if (static_cast<int32_t>(value.source) != 0) obj["source"] = toJsonValue(value.source);
  if (!value.preview.empty()) obj["preview"] = toJsonValue(value.preview);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SenderBlock& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("id")) fromJsonValue(json["id"], out.id);
  if (json.contains("source")) fromJsonValue(json["source"], out.source);
  if (json.contains("preview")) fromJsonValue(json["preview"], out.preview);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::ask::v1::SenderBlock& a, const ::tokuly::ask::v1::SenderBlock& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::SenderBlock& a, const ::tokuly::ask::v1::SenderBlock& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SenderRecord& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.sender) obj["sender"] = toJsonValue(*value.sender);
  if (value.recipient) obj["recipient"] = toJsonValue(*value.recipient);
  if (value.signed_ != 0) obj["signed"] = toJsonValue(value.signed_);
  if (value.dropped != 0) obj["dropped"] = toJsonValue(value.dropped);
  if (value.sender_banned != 0) obj["senderBanned"] = toJsonValue(value.sender_banned);
  if (value.created_at.seconds != 0 || value.created_at.nanos != 0) obj["createdAt"] = toJsonValue(value.created_at);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SenderRecord& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("sender")) fromJsonValue(json["sender"], out.sender);
  if (json.contains("recipient")) fromJsonValue(json["recipient"], out.recipient);
  if (json.contains("signed")) fromJsonValue(json["signed"], out.signed_);
  if (json.contains("dropped")) fromJsonValue(json["dropped"], out.dropped);
  if (json.contains("senderBanned")) fromJsonValue(json["senderBanned"], out.sender_banned);
  if (json.contains("createdAt")) fromJsonValue(json["createdAt"], out.created_at);
}
inline bool operator==(const ::tokuly::ask::v1::SenderRecord& a, const ::tokuly::ask::v1::SenderRecord& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::SenderRecord& a, const ::tokuly::ask::v1::SenderRecord& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SetPollQuestionEnabledRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.question_id.empty()) obj["questionId"] = toJsonValue(value.question_id);
  if (value.enabled != 0) obj["enabled"] = toJsonValue(value.enabled);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SetPollQuestionEnabledRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questionId")) fromJsonValue(json["questionId"], out.question_id);
  if (json.contains("enabled")) fromJsonValue(json["enabled"], out.enabled);
}
inline bool operator==(const ::tokuly::ask::v1::SetPollQuestionEnabledRequest& a, const ::tokuly::ask::v1::SetPollQuestionEnabledRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::SetPollQuestionEnabledRequest& a, const ::tokuly::ask::v1::SetPollQuestionEnabledRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SetPollQuestionEnabledResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.question) obj["question"] = toJsonValue(*value.question);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SetPollQuestionEnabledResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
}
inline bool operator==(const ::tokuly::ask::v1::SetPollQuestionEnabledResponse& a, const ::tokuly::ask::v1::SetPollQuestionEnabledResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::SetPollQuestionEnabledResponse& a, const ::tokuly::ask::v1::SetPollQuestionEnabledResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SetResponsePublishedRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.response_id.empty()) obj["responseId"] = toJsonValue(value.response_id);
  if (value.published != 0) obj["published"] = toJsonValue(value.published);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SetResponsePublishedRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("responseId")) fromJsonValue(json["responseId"], out.response_id);
  if (json.contains("published")) fromJsonValue(json["published"], out.published);
}
inline bool operator==(const ::tokuly::ask::v1::SetResponsePublishedRequest& a, const ::tokuly::ask::v1::SetResponsePublishedRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::SetResponsePublishedRequest& a, const ::tokuly::ask::v1::SetResponsePublishedRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SetResponsePublishedResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.response) obj["response"] = toJsonValue(*value.response);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SetResponsePublishedResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("response")) fromJsonValue(json["response"], out.response);
}
inline bool operator==(const ::tokuly::ask::v1::SetResponsePublishedResponse& a, const ::tokuly::ask::v1::SetResponsePublishedResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::SetResponsePublishedResponse& a, const ::tokuly::ask::v1::SetResponsePublishedResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::Settings& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.box_open != 0) obj["boxOpen"] = toJsonValue(value.box_open);
  if (static_cast<int32_t>(value.audience) != 0) obj["audience"] = toJsonValue(value.audience);
  if (!value.box_prompt.empty()) obj["boxPrompt"] = toJsonValue(value.box_prompt);
  if (value.allow_signed != 0) obj["allowSigned"] = toJsonValue(value.allow_signed);
  if (value.allow_images != 0) obj["allowImages"] = toJsonValue(value.allow_images);
  if (!value.muted_words.empty()) obj["mutedWords"] = toJsonValue(value.muted_words);
  if (value.in_polls != 0) obj["inPolls"] = toJsonValue(value.in_polls);
  if (value.allow_hints != 0) obj["allowHints"] = toJsonValue(value.allow_hints);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::Settings& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("boxOpen")) fromJsonValue(json["boxOpen"], out.box_open);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("boxPrompt")) fromJsonValue(json["boxPrompt"], out.box_prompt);
  if (json.contains("allowSigned")) fromJsonValue(json["allowSigned"], out.allow_signed);
  if (json.contains("allowImages")) fromJsonValue(json["allowImages"], out.allow_images);
  if (json.contains("mutedWords")) fromJsonValue(json["mutedWords"], out.muted_words);
  if (json.contains("inPolls")) fromJsonValue(json["inPolls"], out.in_polls);
  if (json.contains("allowHints")) fromJsonValue(json["allowHints"], out.allow_hints);
}
inline bool operator==(const ::tokuly::ask::v1::Settings& a, const ::tokuly::ask::v1::Settings& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::Settings& a, const ::tokuly::ask::v1::Settings& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ShufflePollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ShufflePollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
}
inline bool operator==(const ::tokuly::ask::v1::ShufflePollRequest& a, const ::tokuly::ask::v1::ShufflePollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ShufflePollRequest& a, const ::tokuly::ask::v1::ShufflePollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::ShufflePollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.round) obj["round"] = toJsonValue(*value.round);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::ShufflePollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("round")) fromJsonValue(json["round"], out.round);
}
inline bool operator==(const ::tokuly::ask::v1::ShufflePollResponse& a, const ::tokuly::ask::v1::ShufflePollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::ShufflePollResponse& a, const ::tokuly::ask::v1::ShufflePollResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SkipPollRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SkipPollRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
}
inline bool operator==(const ::tokuly::ask::v1::SkipPollRequest& a, const ::tokuly::ask::v1::SkipPollRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::SkipPollRequest& a, const ::tokuly::ask::v1::SkipPollRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::SkipPollResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.round) obj["round"] = toJsonValue(*value.round);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::SkipPollResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("round")) fromJsonValue(json["round"], out.round);
}
inline bool operator==(const ::tokuly::ask::v1::SkipPollResponse& a, const ::tokuly::ask::v1::SkipPollResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::SkipPollResponse& a, const ::tokuly::ask::v1::SkipPollResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::TopFlameEntry& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.user) obj["user"] = toJsonValue(*value.user);
  if (value.count != 0) obj["count"] = toJsonValue(value.count);
  if (value.rank != 0) obj["rank"] = toJsonValue(value.rank);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::TopFlameEntry& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("user")) fromJsonValue(json["user"], out.user);
  if (json.contains("count")) fromJsonValue(json["count"], out.count);
  if (json.contains("rank")) fromJsonValue(json["rank"], out.rank);
}
inline bool operator==(const ::tokuly::ask::v1::TopFlameEntry& a, const ::tokuly::ask::v1::TopFlameEntry& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::TopFlameEntry& a, const ::tokuly::ask::v1::TopFlameEntry& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::UnblockSenderRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.block_id.empty()) obj["blockId"] = toJsonValue(value.block_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::UnblockSenderRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("blockId")) fromJsonValue(json["blockId"], out.block_id);
}
inline bool operator==(const ::tokuly::ask::v1::UnblockSenderRequest& a, const ::tokuly::ask::v1::UnblockSenderRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::UnblockSenderRequest& a, const ::tokuly::ask::v1::UnblockSenderRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::UnblockSenderResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::UnblockSenderResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::ask::v1::UnblockSenderResponse& a, const ::tokuly::ask::v1::UnblockSenderResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::UnblockSenderResponse& a, const ::tokuly::ask::v1::UnblockSenderResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::UpdateAnswerRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.question_id.empty()) obj["questionId"] = toJsonValue(value.question_id);
  if (value.text) obj["text"] = toJsonValue(*value.text);
  if (value.image_asset_id) obj["imageAssetId"] = toJsonValue(*value.image_asset_id);
  if (value.stamp_id) obj["stampId"] = toJsonValue(*value.stamp_id);
  if (value.audience) obj["audience"] = toJsonValue(*value.audience);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::UpdateAnswerRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questionId")) fromJsonValue(json["questionId"], out.question_id);
  if (json.contains("text")) fromJsonValue(json["text"], out.text);
  if (json.contains("imageAssetId")) fromJsonValue(json["imageAssetId"], out.image_asset_id);
  if (json.contains("stampId")) fromJsonValue(json["stampId"], out.stamp_id);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
}
inline bool operator==(const ::tokuly::ask::v1::UpdateAnswerRequest& a, const ::tokuly::ask::v1::UpdateAnswerRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::UpdateAnswerRequest& a, const ::tokuly::ask::v1::UpdateAnswerRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::UpdateAnswerResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.question) obj["question"] = toJsonValue(*value.question);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::UpdateAnswerResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("question")) fromJsonValue(json["question"], out.question);
}
inline bool operator==(const ::tokuly::ask::v1::UpdateAnswerResponse& a, const ::tokuly::ask::v1::UpdateAnswerResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::UpdateAnswerResponse& a, const ::tokuly::ask::v1::UpdateAnswerResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::UpdateSettingsRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.box_open) obj["boxOpen"] = toJsonValue(*value.box_open);
  if (value.audience) obj["audience"] = toJsonValue(*value.audience);
  if (value.box_prompt) obj["boxPrompt"] = toJsonValue(*value.box_prompt);
  if (value.allow_signed) obj["allowSigned"] = toJsonValue(*value.allow_signed);
  if (value.allow_images) obj["allowImages"] = toJsonValue(*value.allow_images);
  if (value.muted_words) obj["mutedWords"] = toJsonValue(*value.muted_words);
  if (value.in_polls) obj["inPolls"] = toJsonValue(*value.in_polls);
  if (value.allow_hints) obj["allowHints"] = toJsonValue(*value.allow_hints);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::UpdateSettingsRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("boxOpen")) fromJsonValue(json["boxOpen"], out.box_open);
  if (json.contains("audience")) fromJsonValue(json["audience"], out.audience);
  if (json.contains("boxPrompt")) fromJsonValue(json["boxPrompt"], out.box_prompt);
  if (json.contains("allowSigned")) fromJsonValue(json["allowSigned"], out.allow_signed);
  if (json.contains("allowImages")) fromJsonValue(json["allowImages"], out.allow_images);
  if (json.contains("mutedWords")) fromJsonValue(json["mutedWords"], out.muted_words);
  if (json.contains("inPolls")) fromJsonValue(json["inPolls"], out.in_polls);
  if (json.contains("allowHints")) fromJsonValue(json["allowHints"], out.allow_hints);
}
inline bool operator==(const ::tokuly::ask::v1::UpdateSettingsRequest& a, const ::tokuly::ask::v1::UpdateSettingsRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::UpdateSettingsRequest& a, const ::tokuly::ask::v1::UpdateSettingsRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::UpdateSettingsResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.settings) obj["settings"] = toJsonValue(*value.settings);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::UpdateSettingsResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("settings")) fromJsonValue(json["settings"], out.settings);
}
inline bool operator==(const ::tokuly::ask::v1::UpdateSettingsResponse& a, const ::tokuly::ask::v1::UpdateSettingsResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::UpdateSettingsResponse& a, const ::tokuly::ask::v1::UpdateSettingsResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::VoteRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.poll_id.empty()) obj["pollId"] = toJsonValue(value.poll_id);
  if (!value.user_id.empty()) obj["userId"] = toJsonValue(value.user_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::VoteRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("pollId")) fromJsonValue(json["pollId"], out.poll_id);
  if (json.contains("userId")) fromJsonValue(json["userId"], out.user_id);
}
inline bool operator==(const ::tokuly::ask::v1::VoteRequest& a, const ::tokuly::ask::v1::VoteRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::VoteRequest& a, const ::tokuly::ask::v1::VoteRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::VoteResponse& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (value.round) obj["round"] = toJsonValue(*value.round);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::VoteResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("round")) fromJsonValue(json["round"], out.round);
}
inline bool operator==(const ::tokuly::ask::v1::VoteResponse& a, const ::tokuly::ask::v1::VoteResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::VoteResponse& a, const ::tokuly::ask::v1::VoteResponse& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::WithdrawQuestionRequest& value) {
  ::tokuly::Json obj = ::tokuly::Json::object();
  if (!value.question_id.empty()) obj["questionId"] = toJsonValue(value.question_id);
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::WithdrawQuestionRequest& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  if (json.contains("questionId")) fromJsonValue(json["questionId"], out.question_id);
}
inline bool operator==(const ::tokuly::ask::v1::WithdrawQuestionRequest& a, const ::tokuly::ask::v1::WithdrawQuestionRequest& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::WithdrawQuestionRequest& a, const ::tokuly::ask::v1::WithdrawQuestionRequest& b) { return !(a == b); }

inline ::tokuly::Json toJsonValue(const ::tokuly::ask::v1::WithdrawQuestionResponse& value) {
  (void)value;
  ::tokuly::Json obj = ::tokuly::Json::object();
  return obj;
}
inline void fromJsonValue(const ::tokuly::Json& json, ::tokuly::ask::v1::WithdrawQuestionResponse& out) {
  if (!json.is_object()) throw ::tokuly::JsonError("expected object");
  (void)out;
}
inline bool operator==(const ::tokuly::ask::v1::WithdrawQuestionResponse& a, const ::tokuly::ask::v1::WithdrawQuestionResponse& b) {
  return toJsonValue(a) == toJsonValue(b);
}
inline bool operator!=(const ::tokuly::ask::v1::WithdrawQuestionResponse& a, const ::tokuly::ask::v1::WithdrawQuestionResponse& b) { return !(a == b); }

}  // namespace v1
}  // namespace ask
}  // namespace tokuly

