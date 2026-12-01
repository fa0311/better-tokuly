// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/ask/v1/ask.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_ask.hpp"

namespace tokuly {
namespace ask {
namespace v1 {
// tokuly.ask.v1.AskModerationService — 6 RPCs.
class AskModerationServiceClient {
 public:
  explicit AskModerationServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.ask.v1.AskModerationService"; }

  ::tokuly::ask::v1::InspectQuestionResponse inspectQuestion(const ::tokuly::ask::v1::InspectQuestionRequest& request) {
    return client_.call<::tokuly::ask::v1::InspectQuestionRequest, ::tokuly::ask::v1::InspectQuestionResponse>("/tokuly.ask.v1.AskModerationService/InspectQuestion", request);
  }
  ::tokuly::ask::v1::InspectPromptResponseResponse inspectPromptResponse(const ::tokuly::ask::v1::InspectPromptResponseRequest& request) {
    return client_.call<::tokuly::ask::v1::InspectPromptResponseRequest, ::tokuly::ask::v1::InspectPromptResponseResponse>("/tokuly.ask.v1.AskModerationService/InspectPromptResponse", request);
  }
  ::tokuly::ask::v1::InspectFlameResponse inspectFlame(const ::tokuly::ask::v1::InspectFlameRequest& request) {
    return client_.call<::tokuly::ask::v1::InspectFlameRequest, ::tokuly::ask::v1::InspectFlameResponse>("/tokuly.ask.v1.AskModerationService/InspectFlame", request);
  }
  ::tokuly::ask::v1::ListPollQuestionsResponse listPollQuestions(const ::tokuly::ask::v1::ListPollQuestionsRequest& request) {
    return client_.call<::tokuly::ask::v1::ListPollQuestionsRequest, ::tokuly::ask::v1::ListPollQuestionsResponse>("/tokuly.ask.v1.AskModerationService/ListPollQuestions", request);
  }
  ::tokuly::ask::v1::AddPollQuestionResponse addPollQuestion(const ::tokuly::ask::v1::AddPollQuestionRequest& request) {
    return client_.call<::tokuly::ask::v1::AddPollQuestionRequest, ::tokuly::ask::v1::AddPollQuestionResponse>("/tokuly.ask.v1.AskModerationService/AddPollQuestion", request);
  }
  ::tokuly::ask::v1::SetPollQuestionEnabledResponse setPollQuestionEnabled(const ::tokuly::ask::v1::SetPollQuestionEnabledRequest& request) {
    return client_.call<::tokuly::ask::v1::SetPollQuestionEnabledRequest, ::tokuly::ask::v1::SetPollQuestionEnabledResponse>("/tokuly.ask.v1.AskModerationService/SetPollQuestionEnabled", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace ask
}  // namespace tokuly

namespace tokuly {
namespace ask {
namespace v1 {
// tokuly.ask.v1.ComplimentService — 9 RPCs.
class ComplimentServiceClient {
 public:
  explicit ComplimentServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.ask.v1.ComplimentService"; }

  ::tokuly::ask::v1::GetRoundResponse getRound(const ::tokuly::ask::v1::GetRoundRequest& request) {
    return client_.call<::tokuly::ask::v1::GetRoundRequest, ::tokuly::ask::v1::GetRoundResponse>("/tokuly.ask.v1.ComplimentService/GetRound", request);
  }
  ::tokuly::ask::v1::VoteResponse vote(const ::tokuly::ask::v1::VoteRequest& request) {
    return client_.call<::tokuly::ask::v1::VoteRequest, ::tokuly::ask::v1::VoteResponse>("/tokuly.ask.v1.ComplimentService/Vote", request);
  }
  ::tokuly::ask::v1::SkipPollResponse skipPoll(const ::tokuly::ask::v1::SkipPollRequest& request) {
    return client_.call<::tokuly::ask::v1::SkipPollRequest, ::tokuly::ask::v1::SkipPollResponse>("/tokuly.ask.v1.ComplimentService/SkipPoll", request);
  }
  ::tokuly::ask::v1::ShufflePollResponse shufflePoll(const ::tokuly::ask::v1::ShufflePollRequest& request) {
    return client_.call<::tokuly::ask::v1::ShufflePollRequest, ::tokuly::ask::v1::ShufflePollResponse>("/tokuly.ask.v1.ComplimentService/ShufflePoll", request);
  }
  ::tokuly::ask::v1::ListFlamesResponse listFlames(const ::tokuly::ask::v1::ListFlamesRequest& request) {
    return client_.call<::tokuly::ask::v1::ListFlamesRequest, ::tokuly::ask::v1::ListFlamesResponse>("/tokuly.ask.v1.ComplimentService/ListFlames", request);
  }
  ::tokuly::ask::v1::GetFlameSummaryResponse getFlameSummary(const ::tokuly::ask::v1::GetFlameSummaryRequest& request) {
    return client_.call<::tokuly::ask::v1::GetFlameSummaryRequest, ::tokuly::ask::v1::GetFlameSummaryResponse>("/tokuly.ask.v1.ComplimentService/GetFlameSummary", request);
  }
  ::tokuly::ask::v1::MarkFlamesSeenResponse markFlamesSeen(const ::tokuly::ask::v1::MarkFlamesSeenRequest& request) {
    return client_.call<::tokuly::ask::v1::MarkFlamesSeenRequest, ::tokuly::ask::v1::MarkFlamesSeenResponse>("/tokuly.ask.v1.ComplimentService/MarkFlamesSeen", request);
  }
  ::tokuly::ask::v1::BuyHintResponse buyHint(const ::tokuly::ask::v1::BuyHintRequest& request) {
    return client_.call<::tokuly::ask::v1::BuyHintRequest, ::tokuly::ask::v1::BuyHintResponse>("/tokuly.ask.v1.ComplimentService/BuyHint", request);
  }
  ::tokuly::ask::v1::GetTopFlamesResponse getTopFlames(const ::tokuly::ask::v1::GetTopFlamesRequest& request) {
    return client_.call<::tokuly::ask::v1::GetTopFlamesRequest, ::tokuly::ask::v1::GetTopFlamesResponse>("/tokuly.ask.v1.ComplimentService/GetTopFlames", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace ask
}  // namespace tokuly

namespace tokuly {
namespace ask {
namespace v1 {
// tokuly.ask.v1.PromptService — 12 RPCs.
class PromptServiceClient {
 public:
  explicit PromptServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.ask.v1.PromptService"; }

  ::tokuly::ask::v1::CreatePromptResponse createPrompt(const ::tokuly::ask::v1::CreatePromptRequest& request) {
    return client_.call<::tokuly::ask::v1::CreatePromptRequest, ::tokuly::ask::v1::CreatePromptResponse>("/tokuly.ask.v1.PromptService/CreatePrompt", request);
  }
  ::tokuly::ask::v1::ClosePromptResponse closePrompt(const ::tokuly::ask::v1::ClosePromptRequest& request) {
    return client_.call<::tokuly::ask::v1::ClosePromptRequest, ::tokuly::ask::v1::ClosePromptResponse>("/tokuly.ask.v1.PromptService/ClosePrompt", request);
  }
  ::tokuly::ask::v1::DeletePromptResponse deletePrompt(const ::tokuly::ask::v1::DeletePromptRequest& request) {
    return client_.call<::tokuly::ask::v1::DeletePromptRequest, ::tokuly::ask::v1::DeletePromptResponse>("/tokuly.ask.v1.PromptService/DeletePrompt", request);
  }
  ::tokuly::ask::v1::GetPromptResponse getPrompt(const ::tokuly::ask::v1::GetPromptRequest& request) {
    return client_.call<::tokuly::ask::v1::GetPromptRequest, ::tokuly::ask::v1::GetPromptResponse>("/tokuly.ask.v1.PromptService/GetPrompt", request);
  }
  ::tokuly::ask::v1::ListPromptsResponse listPrompts(const ::tokuly::ask::v1::ListPromptsRequest& request) {
    return client_.call<::tokuly::ask::v1::ListPromptsRequest, ::tokuly::ask::v1::ListPromptsResponse>("/tokuly.ask.v1.PromptService/ListPrompts", request);
  }
  ::tokuly::ask::v1::ListFriendPromptsResponse listFriendPrompts(const ::tokuly::ask::v1::ListFriendPromptsRequest& request) {
    return client_.call<::tokuly::ask::v1::ListFriendPromptsRequest, ::tokuly::ask::v1::ListFriendPromptsResponse>("/tokuly.ask.v1.PromptService/ListFriendPrompts", request);
  }
  ::tokuly::ask::v1::RespondToPromptResponse respondToPrompt(const ::tokuly::ask::v1::RespondToPromptRequest& request) {
    return client_.call<::tokuly::ask::v1::RespondToPromptRequest, ::tokuly::ask::v1::RespondToPromptResponse>("/tokuly.ask.v1.PromptService/RespondToPrompt", request);
  }
  ::tokuly::ask::v1::ListPromptResponsesResponse listPromptResponses(const ::tokuly::ask::v1::ListPromptResponsesRequest& request) {
    return client_.call<::tokuly::ask::v1::ListPromptResponsesRequest, ::tokuly::ask::v1::ListPromptResponsesResponse>("/tokuly.ask.v1.PromptService/ListPromptResponses", request);
  }
  ::tokuly::ask::v1::ListPublishedResponsesResponse listPublishedResponses(const ::tokuly::ask::v1::ListPublishedResponsesRequest& request) {
    return client_.call<::tokuly::ask::v1::ListPublishedResponsesRequest, ::tokuly::ask::v1::ListPublishedResponsesResponse>("/tokuly.ask.v1.PromptService/ListPublishedResponses", request);
  }
  ::tokuly::ask::v1::SetResponsePublishedResponse setResponsePublished(const ::tokuly::ask::v1::SetResponsePublishedRequest& request) {
    return client_.call<::tokuly::ask::v1::SetResponsePublishedRequest, ::tokuly::ask::v1::SetResponsePublishedResponse>("/tokuly.ask.v1.PromptService/SetResponsePublished", request);
  }
  ::tokuly::ask::v1::ReleaseResponseResponse releaseResponse(const ::tokuly::ask::v1::ReleaseResponseRequest& request) {
    return client_.call<::tokuly::ask::v1::ReleaseResponseRequest, ::tokuly::ask::v1::ReleaseResponseResponse>("/tokuly.ask.v1.PromptService/ReleaseResponse", request);
  }
  ::tokuly::ask::v1::DeleteResponseResponse deleteResponse(const ::tokuly::ask::v1::DeleteResponseRequest& request) {
    return client_.call<::tokuly::ask::v1::DeleteResponseRequest, ::tokuly::ask::v1::DeleteResponseResponse>("/tokuly.ask.v1.PromptService/DeleteResponse", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace ask
}  // namespace tokuly

namespace tokuly {
namespace ask {
namespace v1 {
// tokuly.ask.v1.QuestionBoxService — 19 RPCs.
class QuestionBoxServiceClient {
 public:
  explicit QuestionBoxServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.ask.v1.QuestionBoxService"; }

  ::tokuly::ask::v1::GetSettingsResponse getSettings(const ::tokuly::ask::v1::GetSettingsRequest& request) {
    return client_.call<::tokuly::ask::v1::GetSettingsRequest, ::tokuly::ask::v1::GetSettingsResponse>("/tokuly.ask.v1.QuestionBoxService/GetSettings", request);
  }
  ::tokuly::ask::v1::UpdateSettingsResponse updateSettings(const ::tokuly::ask::v1::UpdateSettingsRequest& request) {
    return client_.call<::tokuly::ask::v1::UpdateSettingsRequest, ::tokuly::ask::v1::UpdateSettingsResponse>("/tokuly.ask.v1.QuestionBoxService/UpdateSettings", request);
  }
  ::tokuly::ask::v1::GetBoxResponse getBox(const ::tokuly::ask::v1::GetBoxRequest& request) {
    return client_.call<::tokuly::ask::v1::GetBoxRequest, ::tokuly::ask::v1::GetBoxResponse>("/tokuly.ask.v1.QuestionBoxService/GetBox", request);
  }
  ::tokuly::ask::v1::AskQuestionResponse askQuestion(const ::tokuly::ask::v1::AskQuestionRequest& request) {
    return client_.call<::tokuly::ask::v1::AskQuestionRequest, ::tokuly::ask::v1::AskQuestionResponse>("/tokuly.ask.v1.QuestionBoxService/AskQuestion", request);
  }
  ::tokuly::ask::v1::ListAskedQuestionsResponse listAskedQuestions(const ::tokuly::ask::v1::ListAskedQuestionsRequest& request) {
    return client_.call<::tokuly::ask::v1::ListAskedQuestionsRequest, ::tokuly::ask::v1::ListAskedQuestionsResponse>("/tokuly.ask.v1.QuestionBoxService/ListAskedQuestions", request);
  }
  ::tokuly::ask::v1::WithdrawQuestionResponse withdrawQuestion(const ::tokuly::ask::v1::WithdrawQuestionRequest& request) {
    return client_.call<::tokuly::ask::v1::WithdrawQuestionRequest, ::tokuly::ask::v1::WithdrawQuestionResponse>("/tokuly.ask.v1.QuestionBoxService/WithdrawQuestion", request);
  }
  ::tokuly::ask::v1::ListInboxResponse listInbox(const ::tokuly::ask::v1::ListInboxRequest& request) {
    return client_.call<::tokuly::ask::v1::ListInboxRequest, ::tokuly::ask::v1::ListInboxResponse>("/tokuly.ask.v1.QuestionBoxService/ListInbox", request);
  }
  ::tokuly::ask::v1::GetInboxCountsResponse getInboxCounts(const ::tokuly::ask::v1::GetInboxCountsRequest& request) {
    return client_.call<::tokuly::ask::v1::GetInboxCountsRequest, ::tokuly::ask::v1::GetInboxCountsResponse>("/tokuly.ask.v1.QuestionBoxService/GetInboxCounts", request);
  }
  ::tokuly::ask::v1::MarkQuestionsReadResponse markQuestionsRead(const ::tokuly::ask::v1::MarkQuestionsReadRequest& request) {
    return client_.call<::tokuly::ask::v1::MarkQuestionsReadRequest, ::tokuly::ask::v1::MarkQuestionsReadResponse>("/tokuly.ask.v1.QuestionBoxService/MarkQuestionsRead", request);
  }
  ::tokuly::ask::v1::MoveQuestionResponse moveQuestion(const ::tokuly::ask::v1::MoveQuestionRequest& request) {
    return client_.call<::tokuly::ask::v1::MoveQuestionRequest, ::tokuly::ask::v1::MoveQuestionResponse>("/tokuly.ask.v1.QuestionBoxService/MoveQuestion", request);
  }
  ::tokuly::ask::v1::DeleteQuestionResponse deleteQuestion(const ::tokuly::ask::v1::DeleteQuestionRequest& request) {
    return client_.call<::tokuly::ask::v1::DeleteQuestionRequest, ::tokuly::ask::v1::DeleteQuestionResponse>("/tokuly.ask.v1.QuestionBoxService/DeleteQuestion", request);
  }
  ::tokuly::ask::v1::AnswerQuestionResponse answerQuestion(const ::tokuly::ask::v1::AnswerQuestionRequest& request) {
    return client_.call<::tokuly::ask::v1::AnswerQuestionRequest, ::tokuly::ask::v1::AnswerQuestionResponse>("/tokuly.ask.v1.QuestionBoxService/AnswerQuestion", request);
  }
  ::tokuly::ask::v1::UpdateAnswerResponse updateAnswer(const ::tokuly::ask::v1::UpdateAnswerRequest& request) {
    return client_.call<::tokuly::ask::v1::UpdateAnswerRequest, ::tokuly::ask::v1::UpdateAnswerResponse>("/tokuly.ask.v1.QuestionBoxService/UpdateAnswer", request);
  }
  ::tokuly::ask::v1::DeleteAnswerResponse deleteAnswer(const ::tokuly::ask::v1::DeleteAnswerRequest& request) {
    return client_.call<::tokuly::ask::v1::DeleteAnswerRequest, ::tokuly::ask::v1::DeleteAnswerResponse>("/tokuly.ask.v1.QuestionBoxService/DeleteAnswer", request);
  }
  ::tokuly::ask::v1::ListAnswersResponse listAnswers(const ::tokuly::ask::v1::ListAnswersRequest& request) {
    return client_.call<::tokuly::ask::v1::ListAnswersRequest, ::tokuly::ask::v1::ListAnswersResponse>("/tokuly.ask.v1.QuestionBoxService/ListAnswers", request);
  }
  ::tokuly::ask::v1::GetQuestionResponse getQuestion(const ::tokuly::ask::v1::GetQuestionRequest& request) {
    return client_.call<::tokuly::ask::v1::GetQuestionRequest, ::tokuly::ask::v1::GetQuestionResponse>("/tokuly.ask.v1.QuestionBoxService/GetQuestion", request);
  }
  ::tokuly::ask::v1::BlockSenderResponse blockSender(const ::tokuly::ask::v1::BlockSenderRequest& request) {
    return client_.call<::tokuly::ask::v1::BlockSenderRequest, ::tokuly::ask::v1::BlockSenderResponse>("/tokuly.ask.v1.QuestionBoxService/BlockSender", request);
  }
  ::tokuly::ask::v1::ListSenderBlocksResponse listSenderBlocks(const ::tokuly::ask::v1::ListSenderBlocksRequest& request) {
    return client_.call<::tokuly::ask::v1::ListSenderBlocksRequest, ::tokuly::ask::v1::ListSenderBlocksResponse>("/tokuly.ask.v1.QuestionBoxService/ListSenderBlocks", request);
  }
  ::tokuly::ask::v1::UnblockSenderResponse unblockSender(const ::tokuly::ask::v1::UnblockSenderRequest& request) {
    return client_.call<::tokuly::ask::v1::UnblockSenderRequest, ::tokuly::ask::v1::UnblockSenderResponse>("/tokuly.ask.v1.QuestionBoxService/UnblockSender", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace ask
}  // namespace tokuly

