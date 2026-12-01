<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Ask\V1\AnswerQuestionRequest;
use Tokuly\Sdk\Generated\Ask\V1\AnswerQuestionResponse;
use Tokuly\Sdk\Generated\Ask\V1\AskQuestionRequest;
use Tokuly\Sdk\Generated\Ask\V1\AskQuestionResponse;
use Tokuly\Sdk\Generated\Ask\V1\BlockSenderRequest;
use Tokuly\Sdk\Generated\Ask\V1\BlockSenderResponse;
use Tokuly\Sdk\Generated\Ask\V1\DeleteAnswerRequest;
use Tokuly\Sdk\Generated\Ask\V1\DeleteAnswerResponse;
use Tokuly\Sdk\Generated\Ask\V1\DeleteQuestionRequest;
use Tokuly\Sdk\Generated\Ask\V1\DeleteQuestionResponse;
use Tokuly\Sdk\Generated\Ask\V1\GetBoxRequest;
use Tokuly\Sdk\Generated\Ask\V1\GetBoxResponse;
use Tokuly\Sdk\Generated\Ask\V1\GetInboxCountsRequest;
use Tokuly\Sdk\Generated\Ask\V1\GetInboxCountsResponse;
use Tokuly\Sdk\Generated\Ask\V1\GetQuestionRequest;
use Tokuly\Sdk\Generated\Ask\V1\GetQuestionResponse;
use Tokuly\Sdk\Generated\Ask\V1\GetSettingsRequest;
use Tokuly\Sdk\Generated\Ask\V1\GetSettingsResponse;
use Tokuly\Sdk\Generated\Ask\V1\ListAnswersRequest;
use Tokuly\Sdk\Generated\Ask\V1\ListAnswersResponse;
use Tokuly\Sdk\Generated\Ask\V1\ListAskedQuestionsRequest;
use Tokuly\Sdk\Generated\Ask\V1\ListAskedQuestionsResponse;
use Tokuly\Sdk\Generated\Ask\V1\ListInboxRequest;
use Tokuly\Sdk\Generated\Ask\V1\ListInboxResponse;
use Tokuly\Sdk\Generated\Ask\V1\ListSenderBlocksRequest;
use Tokuly\Sdk\Generated\Ask\V1\ListSenderBlocksResponse;
use Tokuly\Sdk\Generated\Ask\V1\MarkQuestionsReadRequest;
use Tokuly\Sdk\Generated\Ask\V1\MarkQuestionsReadResponse;
use Tokuly\Sdk\Generated\Ask\V1\MoveQuestionRequest;
use Tokuly\Sdk\Generated\Ask\V1\MoveQuestionResponse;
use Tokuly\Sdk\Generated\Ask\V1\UnblockSenderRequest;
use Tokuly\Sdk\Generated\Ask\V1\UnblockSenderResponse;
use Tokuly\Sdk\Generated\Ask\V1\UpdateAnswerRequest;
use Tokuly\Sdk\Generated\Ask\V1\UpdateAnswerResponse;
use Tokuly\Sdk\Generated\Ask\V1\UpdateSettingsRequest;
use Tokuly\Sdk\Generated\Ask\V1\UpdateSettingsResponse;
use Tokuly\Sdk\Generated\Ask\V1\WithdrawQuestionRequest;
use Tokuly\Sdk\Generated\Ask\V1\WithdrawQuestionResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.ask.v1.QuestionBoxService`.
 */
final class QuestionBoxServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.ask.v1.QuestionBoxService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetSettings' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/GetSettings', 'request' => GetSettingsRequest::class, 'response' => GetSettingsResponse::class],
        'UpdateSettings' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/UpdateSettings', 'request' => UpdateSettingsRequest::class, 'response' => UpdateSettingsResponse::class],
        'GetBox' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/GetBox', 'request' => GetBoxRequest::class, 'response' => GetBoxResponse::class],
        'AskQuestion' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/AskQuestion', 'request' => AskQuestionRequest::class, 'response' => AskQuestionResponse::class],
        'ListAskedQuestions' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/ListAskedQuestions', 'request' => ListAskedQuestionsRequest::class, 'response' => ListAskedQuestionsResponse::class],
        'WithdrawQuestion' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/WithdrawQuestion', 'request' => WithdrawQuestionRequest::class, 'response' => WithdrawQuestionResponse::class],
        'ListInbox' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/ListInbox', 'request' => ListInboxRequest::class, 'response' => ListInboxResponse::class],
        'GetInboxCounts' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/GetInboxCounts', 'request' => GetInboxCountsRequest::class, 'response' => GetInboxCountsResponse::class],
        'MarkQuestionsRead' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/MarkQuestionsRead', 'request' => MarkQuestionsReadRequest::class, 'response' => MarkQuestionsReadResponse::class],
        'MoveQuestion' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/MoveQuestion', 'request' => MoveQuestionRequest::class, 'response' => MoveQuestionResponse::class],
        'DeleteQuestion' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/DeleteQuestion', 'request' => DeleteQuestionRequest::class, 'response' => DeleteQuestionResponse::class],
        'AnswerQuestion' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/AnswerQuestion', 'request' => AnswerQuestionRequest::class, 'response' => AnswerQuestionResponse::class],
        'UpdateAnswer' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/UpdateAnswer', 'request' => UpdateAnswerRequest::class, 'response' => UpdateAnswerResponse::class],
        'DeleteAnswer' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/DeleteAnswer', 'request' => DeleteAnswerRequest::class, 'response' => DeleteAnswerResponse::class],
        'ListAnswers' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/ListAnswers', 'request' => ListAnswersRequest::class, 'response' => ListAnswersResponse::class],
        'GetQuestion' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/GetQuestion', 'request' => GetQuestionRequest::class, 'response' => GetQuestionResponse::class],
        'BlockSender' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/BlockSender', 'request' => BlockSenderRequest::class, 'response' => BlockSenderResponse::class],
        'ListSenderBlocks' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/ListSenderBlocks', 'request' => ListSenderBlocksRequest::class, 'response' => ListSenderBlocksResponse::class],
        'UnblockSender' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.QuestionBoxService/UnblockSender', 'request' => UnblockSenderRequest::class, 'response' => UnblockSenderResponse::class],
    ];

    /**
     * @param GetSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getSettings(GetSettingsRequest|array $request, array $headers = []): GetSettingsResponse
    {
        return $this->callUnary('GetSettings', $request, GetSettingsRequest::class, GetSettingsResponse::class, $headers);
    }

    /**
     * @param UpdateSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateSettings(UpdateSettingsRequest|array $request, array $headers = []): UpdateSettingsResponse
    {
        return $this->callUnary('UpdateSettings', $request, UpdateSettingsRequest::class, UpdateSettingsResponse::class, $headers);
    }

    /**
     * @param GetBoxRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getBox(GetBoxRequest|array $request, array $headers = []): GetBoxResponse
    {
        return $this->callUnary('GetBox', $request, GetBoxRequest::class, GetBoxResponse::class, $headers);
    }

    /**
     * @param AskQuestionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function askQuestion(AskQuestionRequest|array $request, array $headers = []): AskQuestionResponse
    {
        return $this->callUnary('AskQuestion', $request, AskQuestionRequest::class, AskQuestionResponse::class, $headers);
    }

    /**
     * @param ListAskedQuestionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listAskedQuestions(ListAskedQuestionsRequest|array $request, array $headers = []): ListAskedQuestionsResponse
    {
        return $this->callUnary('ListAskedQuestions', $request, ListAskedQuestionsRequest::class, ListAskedQuestionsResponse::class, $headers);
    }

    /**
     * @param WithdrawQuestionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function withdrawQuestion(WithdrawQuestionRequest|array $request, array $headers = []): WithdrawQuestionResponse
    {
        return $this->callUnary('WithdrawQuestion', $request, WithdrawQuestionRequest::class, WithdrawQuestionResponse::class, $headers);
    }

    /**
     * @param ListInboxRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listInbox(ListInboxRequest|array $request, array $headers = []): ListInboxResponse
    {
        return $this->callUnary('ListInbox', $request, ListInboxRequest::class, ListInboxResponse::class, $headers);
    }

    /**
     * @param GetInboxCountsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getInboxCounts(GetInboxCountsRequest|array $request, array $headers = []): GetInboxCountsResponse
    {
        return $this->callUnary('GetInboxCounts', $request, GetInboxCountsRequest::class, GetInboxCountsResponse::class, $headers);
    }

    /**
     * @param MarkQuestionsReadRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function markQuestionsRead(MarkQuestionsReadRequest|array $request, array $headers = []): MarkQuestionsReadResponse
    {
        return $this->callUnary('MarkQuestionsRead', $request, MarkQuestionsReadRequest::class, MarkQuestionsReadResponse::class, $headers);
    }

    /**
     * @param MoveQuestionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function moveQuestion(MoveQuestionRequest|array $request, array $headers = []): MoveQuestionResponse
    {
        return $this->callUnary('MoveQuestion', $request, MoveQuestionRequest::class, MoveQuestionResponse::class, $headers);
    }

    /**
     * @param DeleteQuestionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteQuestion(DeleteQuestionRequest|array $request, array $headers = []): DeleteQuestionResponse
    {
        return $this->callUnary('DeleteQuestion', $request, DeleteQuestionRequest::class, DeleteQuestionResponse::class, $headers);
    }

    /**
     * @param AnswerQuestionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function answerQuestion(AnswerQuestionRequest|array $request, array $headers = []): AnswerQuestionResponse
    {
        return $this->callUnary('AnswerQuestion', $request, AnswerQuestionRequest::class, AnswerQuestionResponse::class, $headers);
    }

    /**
     * @param UpdateAnswerRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateAnswer(UpdateAnswerRequest|array $request, array $headers = []): UpdateAnswerResponse
    {
        return $this->callUnary('UpdateAnswer', $request, UpdateAnswerRequest::class, UpdateAnswerResponse::class, $headers);
    }

    /**
     * @param DeleteAnswerRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteAnswer(DeleteAnswerRequest|array $request, array $headers = []): DeleteAnswerResponse
    {
        return $this->callUnary('DeleteAnswer', $request, DeleteAnswerRequest::class, DeleteAnswerResponse::class, $headers);
    }

    /**
     * @param ListAnswersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listAnswers(ListAnswersRequest|array $request, array $headers = []): ListAnswersResponse
    {
        return $this->callUnary('ListAnswers', $request, ListAnswersRequest::class, ListAnswersResponse::class, $headers);
    }

    /**
     * @param GetQuestionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getQuestion(GetQuestionRequest|array $request, array $headers = []): GetQuestionResponse
    {
        return $this->callUnary('GetQuestion', $request, GetQuestionRequest::class, GetQuestionResponse::class, $headers);
    }

    /**
     * @param BlockSenderRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function blockSender(BlockSenderRequest|array $request, array $headers = []): BlockSenderResponse
    {
        return $this->callUnary('BlockSender', $request, BlockSenderRequest::class, BlockSenderResponse::class, $headers);
    }

    /**
     * @param ListSenderBlocksRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSenderBlocks(ListSenderBlocksRequest|array $request, array $headers = []): ListSenderBlocksResponse
    {
        return $this->callUnary('ListSenderBlocks', $request, ListSenderBlocksRequest::class, ListSenderBlocksResponse::class, $headers);
    }

    /**
     * @param UnblockSenderRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unblockSender(UnblockSenderRequest|array $request, array $headers = []): UnblockSenderResponse
    {
        return $this->callUnary('UnblockSender', $request, UnblockSenderRequest::class, UnblockSenderResponse::class, $headers);
    }
}
