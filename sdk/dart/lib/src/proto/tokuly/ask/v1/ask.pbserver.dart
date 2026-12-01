// This is a generated file - do not edit.
//
// Generated from tokuly/ask/v1/ask.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'ask.pb.dart' as $2;
import 'ask.pbjson.dart';

export 'ask.pb.dart';

abstract class QuestionBoxServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetSettingsResponse> getSettings(
      $pb.ServerContext ctx, $2.GetSettingsRequest request);
  $async.Future<$2.UpdateSettingsResponse> updateSettings(
      $pb.ServerContext ctx, $2.UpdateSettingsRequest request);
  $async.Future<$2.GetBoxResponse> getBox(
      $pb.ServerContext ctx, $2.GetBoxRequest request);
  $async.Future<$2.AskQuestionResponse> askQuestion(
      $pb.ServerContext ctx, $2.AskQuestionRequest request);
  $async.Future<$2.ListAskedQuestionsResponse> listAskedQuestions(
      $pb.ServerContext ctx, $2.ListAskedQuestionsRequest request);
  $async.Future<$2.WithdrawQuestionResponse> withdrawQuestion(
      $pb.ServerContext ctx, $2.WithdrawQuestionRequest request);
  $async.Future<$2.ListInboxResponse> listInbox(
      $pb.ServerContext ctx, $2.ListInboxRequest request);
  $async.Future<$2.GetInboxCountsResponse> getInboxCounts(
      $pb.ServerContext ctx, $2.GetInboxCountsRequest request);
  $async.Future<$2.MarkQuestionsReadResponse> markQuestionsRead(
      $pb.ServerContext ctx, $2.MarkQuestionsReadRequest request);
  $async.Future<$2.MoveQuestionResponse> moveQuestion(
      $pb.ServerContext ctx, $2.MoveQuestionRequest request);
  $async.Future<$2.DeleteQuestionResponse> deleteQuestion(
      $pb.ServerContext ctx, $2.DeleteQuestionRequest request);
  $async.Future<$2.AnswerQuestionResponse> answerQuestion(
      $pb.ServerContext ctx, $2.AnswerQuestionRequest request);
  $async.Future<$2.UpdateAnswerResponse> updateAnswer(
      $pb.ServerContext ctx, $2.UpdateAnswerRequest request);
  $async.Future<$2.DeleteAnswerResponse> deleteAnswer(
      $pb.ServerContext ctx, $2.DeleteAnswerRequest request);
  $async.Future<$2.ListAnswersResponse> listAnswers(
      $pb.ServerContext ctx, $2.ListAnswersRequest request);
  $async.Future<$2.GetQuestionResponse> getQuestion(
      $pb.ServerContext ctx, $2.GetQuestionRequest request);
  $async.Future<$2.BlockSenderResponse> blockSender(
      $pb.ServerContext ctx, $2.BlockSenderRequest request);
  $async.Future<$2.ListSenderBlocksResponse> listSenderBlocks(
      $pb.ServerContext ctx, $2.ListSenderBlocksRequest request);
  $async.Future<$2.UnblockSenderResponse> unblockSender(
      $pb.ServerContext ctx, $2.UnblockSenderRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetSettings':
        return $2.GetSettingsRequest();
      case 'UpdateSettings':
        return $2.UpdateSettingsRequest();
      case 'GetBox':
        return $2.GetBoxRequest();
      case 'AskQuestion':
        return $2.AskQuestionRequest();
      case 'ListAskedQuestions':
        return $2.ListAskedQuestionsRequest();
      case 'WithdrawQuestion':
        return $2.WithdrawQuestionRequest();
      case 'ListInbox':
        return $2.ListInboxRequest();
      case 'GetInboxCounts':
        return $2.GetInboxCountsRequest();
      case 'MarkQuestionsRead':
        return $2.MarkQuestionsReadRequest();
      case 'MoveQuestion':
        return $2.MoveQuestionRequest();
      case 'DeleteQuestion':
        return $2.DeleteQuestionRequest();
      case 'AnswerQuestion':
        return $2.AnswerQuestionRequest();
      case 'UpdateAnswer':
        return $2.UpdateAnswerRequest();
      case 'DeleteAnswer':
        return $2.DeleteAnswerRequest();
      case 'ListAnswers':
        return $2.ListAnswersRequest();
      case 'GetQuestion':
        return $2.GetQuestionRequest();
      case 'BlockSender':
        return $2.BlockSenderRequest();
      case 'ListSenderBlocks':
        return $2.ListSenderBlocksRequest();
      case 'UnblockSender':
        return $2.UnblockSenderRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetSettings':
        return getSettings(ctx, request as $2.GetSettingsRequest);
      case 'UpdateSettings':
        return updateSettings(ctx, request as $2.UpdateSettingsRequest);
      case 'GetBox':
        return getBox(ctx, request as $2.GetBoxRequest);
      case 'AskQuestion':
        return askQuestion(ctx, request as $2.AskQuestionRequest);
      case 'ListAskedQuestions':
        return listAskedQuestions(ctx, request as $2.ListAskedQuestionsRequest);
      case 'WithdrawQuestion':
        return withdrawQuestion(ctx, request as $2.WithdrawQuestionRequest);
      case 'ListInbox':
        return listInbox(ctx, request as $2.ListInboxRequest);
      case 'GetInboxCounts':
        return getInboxCounts(ctx, request as $2.GetInboxCountsRequest);
      case 'MarkQuestionsRead':
        return markQuestionsRead(ctx, request as $2.MarkQuestionsReadRequest);
      case 'MoveQuestion':
        return moveQuestion(ctx, request as $2.MoveQuestionRequest);
      case 'DeleteQuestion':
        return deleteQuestion(ctx, request as $2.DeleteQuestionRequest);
      case 'AnswerQuestion':
        return answerQuestion(ctx, request as $2.AnswerQuestionRequest);
      case 'UpdateAnswer':
        return updateAnswer(ctx, request as $2.UpdateAnswerRequest);
      case 'DeleteAnswer':
        return deleteAnswer(ctx, request as $2.DeleteAnswerRequest);
      case 'ListAnswers':
        return listAnswers(ctx, request as $2.ListAnswersRequest);
      case 'GetQuestion':
        return getQuestion(ctx, request as $2.GetQuestionRequest);
      case 'BlockSender':
        return blockSender(ctx, request as $2.BlockSenderRequest);
      case 'ListSenderBlocks':
        return listSenderBlocks(ctx, request as $2.ListSenderBlocksRequest);
      case 'UnblockSender':
        return unblockSender(ctx, request as $2.UnblockSenderRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      QuestionBoxServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => QuestionBoxServiceBase$messageJson;
}

abstract class PromptServiceBase extends $pb.GeneratedService {
  $async.Future<$2.CreatePromptResponse> createPrompt(
      $pb.ServerContext ctx, $2.CreatePromptRequest request);
  $async.Future<$2.ClosePromptResponse> closePrompt(
      $pb.ServerContext ctx, $2.ClosePromptRequest request);
  $async.Future<$2.DeletePromptResponse> deletePrompt(
      $pb.ServerContext ctx, $2.DeletePromptRequest request);
  $async.Future<$2.GetPromptResponse> getPrompt(
      $pb.ServerContext ctx, $2.GetPromptRequest request);
  $async.Future<$2.ListPromptsResponse> listPrompts(
      $pb.ServerContext ctx, $2.ListPromptsRequest request);
  $async.Future<$2.ListFriendPromptsResponse> listFriendPrompts(
      $pb.ServerContext ctx, $2.ListFriendPromptsRequest request);
  $async.Future<$2.RespondToPromptResponse> respondToPrompt(
      $pb.ServerContext ctx, $2.RespondToPromptRequest request);
  $async.Future<$2.ListPromptResponsesResponse> listPromptResponses(
      $pb.ServerContext ctx, $2.ListPromptResponsesRequest request);
  $async.Future<$2.ListPublishedResponsesResponse> listPublishedResponses(
      $pb.ServerContext ctx, $2.ListPublishedResponsesRequest request);
  $async.Future<$2.SetResponsePublishedResponse> setResponsePublished(
      $pb.ServerContext ctx, $2.SetResponsePublishedRequest request);
  $async.Future<$2.ReleaseResponseResponse> releaseResponse(
      $pb.ServerContext ctx, $2.ReleaseResponseRequest request);
  $async.Future<$2.DeleteResponseResponse> deleteResponse(
      $pb.ServerContext ctx, $2.DeleteResponseRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreatePrompt':
        return $2.CreatePromptRequest();
      case 'ClosePrompt':
        return $2.ClosePromptRequest();
      case 'DeletePrompt':
        return $2.DeletePromptRequest();
      case 'GetPrompt':
        return $2.GetPromptRequest();
      case 'ListPrompts':
        return $2.ListPromptsRequest();
      case 'ListFriendPrompts':
        return $2.ListFriendPromptsRequest();
      case 'RespondToPrompt':
        return $2.RespondToPromptRequest();
      case 'ListPromptResponses':
        return $2.ListPromptResponsesRequest();
      case 'ListPublishedResponses':
        return $2.ListPublishedResponsesRequest();
      case 'SetResponsePublished':
        return $2.SetResponsePublishedRequest();
      case 'ReleaseResponse':
        return $2.ReleaseResponseRequest();
      case 'DeleteResponse':
        return $2.DeleteResponseRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreatePrompt':
        return createPrompt(ctx, request as $2.CreatePromptRequest);
      case 'ClosePrompt':
        return closePrompt(ctx, request as $2.ClosePromptRequest);
      case 'DeletePrompt':
        return deletePrompt(ctx, request as $2.DeletePromptRequest);
      case 'GetPrompt':
        return getPrompt(ctx, request as $2.GetPromptRequest);
      case 'ListPrompts':
        return listPrompts(ctx, request as $2.ListPromptsRequest);
      case 'ListFriendPrompts':
        return listFriendPrompts(ctx, request as $2.ListFriendPromptsRequest);
      case 'RespondToPrompt':
        return respondToPrompt(ctx, request as $2.RespondToPromptRequest);
      case 'ListPromptResponses':
        return listPromptResponses(
            ctx, request as $2.ListPromptResponsesRequest);
      case 'ListPublishedResponses':
        return listPublishedResponses(
            ctx, request as $2.ListPublishedResponsesRequest);
      case 'SetResponsePublished':
        return setResponsePublished(
            ctx, request as $2.SetResponsePublishedRequest);
      case 'ReleaseResponse':
        return releaseResponse(ctx, request as $2.ReleaseResponseRequest);
      case 'DeleteResponse':
        return deleteResponse(ctx, request as $2.DeleteResponseRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => PromptServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => PromptServiceBase$messageJson;
}

abstract class ComplimentServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetRoundResponse> getRound(
      $pb.ServerContext ctx, $2.GetRoundRequest request);
  $async.Future<$2.VoteResponse> vote(
      $pb.ServerContext ctx, $2.VoteRequest request);
  $async.Future<$2.SkipPollResponse> skipPoll(
      $pb.ServerContext ctx, $2.SkipPollRequest request);
  $async.Future<$2.ShufflePollResponse> shufflePoll(
      $pb.ServerContext ctx, $2.ShufflePollRequest request);
  $async.Future<$2.ListFlamesResponse> listFlames(
      $pb.ServerContext ctx, $2.ListFlamesRequest request);
  $async.Future<$2.GetFlameSummaryResponse> getFlameSummary(
      $pb.ServerContext ctx, $2.GetFlameSummaryRequest request);
  $async.Future<$2.MarkFlamesSeenResponse> markFlamesSeen(
      $pb.ServerContext ctx, $2.MarkFlamesSeenRequest request);
  $async.Future<$2.BuyHintResponse> buyHint(
      $pb.ServerContext ctx, $2.BuyHintRequest request);
  $async.Future<$2.GetTopFlamesResponse> getTopFlames(
      $pb.ServerContext ctx, $2.GetTopFlamesRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetRound':
        return $2.GetRoundRequest();
      case 'Vote':
        return $2.VoteRequest();
      case 'SkipPoll':
        return $2.SkipPollRequest();
      case 'ShufflePoll':
        return $2.ShufflePollRequest();
      case 'ListFlames':
        return $2.ListFlamesRequest();
      case 'GetFlameSummary':
        return $2.GetFlameSummaryRequest();
      case 'MarkFlamesSeen':
        return $2.MarkFlamesSeenRequest();
      case 'BuyHint':
        return $2.BuyHintRequest();
      case 'GetTopFlames':
        return $2.GetTopFlamesRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetRound':
        return getRound(ctx, request as $2.GetRoundRequest);
      case 'Vote':
        return vote(ctx, request as $2.VoteRequest);
      case 'SkipPoll':
        return skipPoll(ctx, request as $2.SkipPollRequest);
      case 'ShufflePoll':
        return shufflePoll(ctx, request as $2.ShufflePollRequest);
      case 'ListFlames':
        return listFlames(ctx, request as $2.ListFlamesRequest);
      case 'GetFlameSummary':
        return getFlameSummary(ctx, request as $2.GetFlameSummaryRequest);
      case 'MarkFlamesSeen':
        return markFlamesSeen(ctx, request as $2.MarkFlamesSeenRequest);
      case 'BuyHint':
        return buyHint(ctx, request as $2.BuyHintRequest);
      case 'GetTopFlames':
        return getTopFlames(ctx, request as $2.GetTopFlamesRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      ComplimentServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ComplimentServiceBase$messageJson;
}

abstract class AskModerationServiceBase extends $pb.GeneratedService {
  $async.Future<$2.InspectQuestionResponse> inspectQuestion(
      $pb.ServerContext ctx, $2.InspectQuestionRequest request);
  $async.Future<$2.InspectPromptResponseResponse> inspectPromptResponse(
      $pb.ServerContext ctx, $2.InspectPromptResponseRequest request);
  $async.Future<$2.InspectFlameResponse> inspectFlame(
      $pb.ServerContext ctx, $2.InspectFlameRequest request);
  $async.Future<$2.ListPollQuestionsResponse> listPollQuestions(
      $pb.ServerContext ctx, $2.ListPollQuestionsRequest request);
  $async.Future<$2.AddPollQuestionResponse> addPollQuestion(
      $pb.ServerContext ctx, $2.AddPollQuestionRequest request);
  $async.Future<$2.SetPollQuestionEnabledResponse> setPollQuestionEnabled(
      $pb.ServerContext ctx, $2.SetPollQuestionEnabledRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'InspectQuestion':
        return $2.InspectQuestionRequest();
      case 'InspectPromptResponse':
        return $2.InspectPromptResponseRequest();
      case 'InspectFlame':
        return $2.InspectFlameRequest();
      case 'ListPollQuestions':
        return $2.ListPollQuestionsRequest();
      case 'AddPollQuestion':
        return $2.AddPollQuestionRequest();
      case 'SetPollQuestionEnabled':
        return $2.SetPollQuestionEnabledRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'InspectQuestion':
        return inspectQuestion(ctx, request as $2.InspectQuestionRequest);
      case 'InspectPromptResponse':
        return inspectPromptResponse(
            ctx, request as $2.InspectPromptResponseRequest);
      case 'InspectFlame':
        return inspectFlame(ctx, request as $2.InspectFlameRequest);
      case 'ListPollQuestions':
        return listPollQuestions(ctx, request as $2.ListPollQuestionsRequest);
      case 'AddPollQuestion':
        return addPollQuestion(ctx, request as $2.AddPollQuestionRequest);
      case 'SetPollQuestionEnabled':
        return setPollQuestionEnabled(
            ctx, request as $2.SetPollQuestionEnabledRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      AskModerationServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => AskModerationServiceBase$messageJson;
}
