<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Ask\V1\AddPollQuestionRequest;
use Tokuly\Sdk\Generated\Ask\V1\AddPollQuestionResponse;
use Tokuly\Sdk\Generated\Ask\V1\InspectFlameRequest;
use Tokuly\Sdk\Generated\Ask\V1\InspectFlameResponse;
use Tokuly\Sdk\Generated\Ask\V1\InspectPromptResponseRequest;
use Tokuly\Sdk\Generated\Ask\V1\InspectPromptResponseResponse;
use Tokuly\Sdk\Generated\Ask\V1\InspectQuestionRequest;
use Tokuly\Sdk\Generated\Ask\V1\InspectQuestionResponse;
use Tokuly\Sdk\Generated\Ask\V1\ListPollQuestionsRequest;
use Tokuly\Sdk\Generated\Ask\V1\ListPollQuestionsResponse;
use Tokuly\Sdk\Generated\Ask\V1\SetPollQuestionEnabledRequest;
use Tokuly\Sdk\Generated\Ask\V1\SetPollQuestionEnabledResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.ask.v1.AskModerationService`.
 */
final class AskModerationServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.ask.v1.AskModerationService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'InspectQuestion' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.AskModerationService/InspectQuestion', 'request' => InspectQuestionRequest::class, 'response' => InspectQuestionResponse::class],
        'InspectPromptResponse' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.AskModerationService/InspectPromptResponse', 'request' => InspectPromptResponseRequest::class, 'response' => InspectPromptResponseResponse::class],
        'InspectFlame' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.AskModerationService/InspectFlame', 'request' => InspectFlameRequest::class, 'response' => InspectFlameResponse::class],
        'ListPollQuestions' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.AskModerationService/ListPollQuestions', 'request' => ListPollQuestionsRequest::class, 'response' => ListPollQuestionsResponse::class],
        'AddPollQuestion' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.AskModerationService/AddPollQuestion', 'request' => AddPollQuestionRequest::class, 'response' => AddPollQuestionResponse::class],
        'SetPollQuestionEnabled' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.AskModerationService/SetPollQuestionEnabled', 'request' => SetPollQuestionEnabledRequest::class, 'response' => SetPollQuestionEnabledResponse::class],
    ];

    /**
     * @param InspectQuestionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function inspectQuestion(InspectQuestionRequest|array $request, array $headers = []): InspectQuestionResponse
    {
        return $this->callUnary('InspectQuestion', $request, InspectQuestionRequest::class, InspectQuestionResponse::class, $headers);
    }

    /**
     * @param InspectPromptResponseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function inspectPromptResponse(InspectPromptResponseRequest|array $request, array $headers = []): InspectPromptResponseResponse
    {
        return $this->callUnary('InspectPromptResponse', $request, InspectPromptResponseRequest::class, InspectPromptResponseResponse::class, $headers);
    }

    /**
     * @param InspectFlameRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function inspectFlame(InspectFlameRequest|array $request, array $headers = []): InspectFlameResponse
    {
        return $this->callUnary('InspectFlame', $request, InspectFlameRequest::class, InspectFlameResponse::class, $headers);
    }

    /**
     * @param ListPollQuestionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPollQuestions(ListPollQuestionsRequest|array $request, array $headers = []): ListPollQuestionsResponse
    {
        return $this->callUnary('ListPollQuestions', $request, ListPollQuestionsRequest::class, ListPollQuestionsResponse::class, $headers);
    }

    /**
     * @param AddPollQuestionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addPollQuestion(AddPollQuestionRequest|array $request, array $headers = []): AddPollQuestionResponse
    {
        return $this->callUnary('AddPollQuestion', $request, AddPollQuestionRequest::class, AddPollQuestionResponse::class, $headers);
    }

    /**
     * @param SetPollQuestionEnabledRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setPollQuestionEnabled(SetPollQuestionEnabledRequest|array $request, array $headers = []): SetPollQuestionEnabledResponse
    {
        return $this->callUnary('SetPollQuestionEnabled', $request, SetPollQuestionEnabledRequest::class, SetPollQuestionEnabledResponse::class, $headers);
    }
}
