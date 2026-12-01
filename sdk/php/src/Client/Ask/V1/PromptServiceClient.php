<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Ask\V1\ClosePromptRequest;
use Tokuly\Sdk\Generated\Ask\V1\ClosePromptResponse;
use Tokuly\Sdk\Generated\Ask\V1\CreatePromptRequest;
use Tokuly\Sdk\Generated\Ask\V1\CreatePromptResponse;
use Tokuly\Sdk\Generated\Ask\V1\DeletePromptRequest;
use Tokuly\Sdk\Generated\Ask\V1\DeletePromptResponse;
use Tokuly\Sdk\Generated\Ask\V1\DeleteResponseRequest;
use Tokuly\Sdk\Generated\Ask\V1\DeleteResponseResponse;
use Tokuly\Sdk\Generated\Ask\V1\GetPromptRequest;
use Tokuly\Sdk\Generated\Ask\V1\GetPromptResponse;
use Tokuly\Sdk\Generated\Ask\V1\ListFriendPromptsRequest;
use Tokuly\Sdk\Generated\Ask\V1\ListFriendPromptsResponse;
use Tokuly\Sdk\Generated\Ask\V1\ListPromptResponsesRequest;
use Tokuly\Sdk\Generated\Ask\V1\ListPromptResponsesResponse;
use Tokuly\Sdk\Generated\Ask\V1\ListPromptsRequest;
use Tokuly\Sdk\Generated\Ask\V1\ListPromptsResponse;
use Tokuly\Sdk\Generated\Ask\V1\ListPublishedResponsesRequest;
use Tokuly\Sdk\Generated\Ask\V1\ListPublishedResponsesResponse;
use Tokuly\Sdk\Generated\Ask\V1\ReleaseResponseRequest;
use Tokuly\Sdk\Generated\Ask\V1\ReleaseResponseResponse;
use Tokuly\Sdk\Generated\Ask\V1\RespondToPromptRequest;
use Tokuly\Sdk\Generated\Ask\V1\RespondToPromptResponse;
use Tokuly\Sdk\Generated\Ask\V1\SetResponsePublishedRequest;
use Tokuly\Sdk\Generated\Ask\V1\SetResponsePublishedResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.ask.v1.PromptService`.
 */
final class PromptServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.ask.v1.PromptService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreatePrompt' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.PromptService/CreatePrompt', 'request' => CreatePromptRequest::class, 'response' => CreatePromptResponse::class],
        'ClosePrompt' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.PromptService/ClosePrompt', 'request' => ClosePromptRequest::class, 'response' => ClosePromptResponse::class],
        'DeletePrompt' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.PromptService/DeletePrompt', 'request' => DeletePromptRequest::class, 'response' => DeletePromptResponse::class],
        'GetPrompt' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.PromptService/GetPrompt', 'request' => GetPromptRequest::class, 'response' => GetPromptResponse::class],
        'ListPrompts' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.PromptService/ListPrompts', 'request' => ListPromptsRequest::class, 'response' => ListPromptsResponse::class],
        'ListFriendPrompts' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.PromptService/ListFriendPrompts', 'request' => ListFriendPromptsRequest::class, 'response' => ListFriendPromptsResponse::class],
        'RespondToPrompt' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.PromptService/RespondToPrompt', 'request' => RespondToPromptRequest::class, 'response' => RespondToPromptResponse::class],
        'ListPromptResponses' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.PromptService/ListPromptResponses', 'request' => ListPromptResponsesRequest::class, 'response' => ListPromptResponsesResponse::class],
        'ListPublishedResponses' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.PromptService/ListPublishedResponses', 'request' => ListPublishedResponsesRequest::class, 'response' => ListPublishedResponsesResponse::class],
        'SetResponsePublished' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.PromptService/SetResponsePublished', 'request' => SetResponsePublishedRequest::class, 'response' => SetResponsePublishedResponse::class],
        'ReleaseResponse' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.PromptService/ReleaseResponse', 'request' => ReleaseResponseRequest::class, 'response' => ReleaseResponseResponse::class],
        'DeleteResponse' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.PromptService/DeleteResponse', 'request' => DeleteResponseRequest::class, 'response' => DeleteResponseResponse::class],
    ];

    /**
     * @param CreatePromptRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createPrompt(CreatePromptRequest|array $request, array $headers = []): CreatePromptResponse
    {
        return $this->callUnary('CreatePrompt', $request, CreatePromptRequest::class, CreatePromptResponse::class, $headers);
    }

    /**
     * @param ClosePromptRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function closePrompt(ClosePromptRequest|array $request, array $headers = []): ClosePromptResponse
    {
        return $this->callUnary('ClosePrompt', $request, ClosePromptRequest::class, ClosePromptResponse::class, $headers);
    }

    /**
     * @param DeletePromptRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deletePrompt(DeletePromptRequest|array $request, array $headers = []): DeletePromptResponse
    {
        return $this->callUnary('DeletePrompt', $request, DeletePromptRequest::class, DeletePromptResponse::class, $headers);
    }

    /**
     * @param GetPromptRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getPrompt(GetPromptRequest|array $request, array $headers = []): GetPromptResponse
    {
        return $this->callUnary('GetPrompt', $request, GetPromptRequest::class, GetPromptResponse::class, $headers);
    }

    /**
     * @param ListPromptsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPrompts(ListPromptsRequest|array $request, array $headers = []): ListPromptsResponse
    {
        return $this->callUnary('ListPrompts', $request, ListPromptsRequest::class, ListPromptsResponse::class, $headers);
    }

    /**
     * @param ListFriendPromptsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFriendPrompts(ListFriendPromptsRequest|array $request, array $headers = []): ListFriendPromptsResponse
    {
        return $this->callUnary('ListFriendPrompts', $request, ListFriendPromptsRequest::class, ListFriendPromptsResponse::class, $headers);
    }

    /**
     * @param RespondToPromptRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function respondToPrompt(RespondToPromptRequest|array $request, array $headers = []): RespondToPromptResponse
    {
        return $this->callUnary('RespondToPrompt', $request, RespondToPromptRequest::class, RespondToPromptResponse::class, $headers);
    }

    /**
     * @param ListPromptResponsesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPromptResponses(ListPromptResponsesRequest|array $request, array $headers = []): ListPromptResponsesResponse
    {
        return $this->callUnary('ListPromptResponses', $request, ListPromptResponsesRequest::class, ListPromptResponsesResponse::class, $headers);
    }

    /**
     * @param ListPublishedResponsesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPublishedResponses(ListPublishedResponsesRequest|array $request, array $headers = []): ListPublishedResponsesResponse
    {
        return $this->callUnary('ListPublishedResponses', $request, ListPublishedResponsesRequest::class, ListPublishedResponsesResponse::class, $headers);
    }

    /**
     * @param SetResponsePublishedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setResponsePublished(SetResponsePublishedRequest|array $request, array $headers = []): SetResponsePublishedResponse
    {
        return $this->callUnary('SetResponsePublished', $request, SetResponsePublishedRequest::class, SetResponsePublishedResponse::class, $headers);
    }

    /**
     * @param ReleaseResponseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function releaseResponse(ReleaseResponseRequest|array $request, array $headers = []): ReleaseResponseResponse
    {
        return $this->callUnary('ReleaseResponse', $request, ReleaseResponseRequest::class, ReleaseResponseResponse::class, $headers);
    }

    /**
     * @param DeleteResponseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteResponse(DeleteResponseRequest|array $request, array $headers = []): DeleteResponseResponse
    {
        return $this->callUnary('DeleteResponse', $request, DeleteResponseRequest::class, DeleteResponseResponse::class, $headers);
    }
}
