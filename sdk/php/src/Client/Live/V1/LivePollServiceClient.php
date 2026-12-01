<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Live\V1\CreatePollRequest;
use Tokuly\Sdk\Generated\Live\V1\CreatePollResponse;
use Tokuly\Sdk\Generated\Live\V1\EndPollRequest;
use Tokuly\Sdk\Generated\Live\V1\EndPollResponse;
use Tokuly\Sdk\Generated\Live\V1\ListPollsRequest;
use Tokuly\Sdk\Generated\Live\V1\ListPollsResponse;
use Tokuly\Sdk\Generated\Live\V1\VotePollRequest;
use Tokuly\Sdk\Generated\Live\V1\VotePollResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.live.v1.LivePollService`.
 */
final class LivePollServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.live.v1.LivePollService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreatePoll' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LivePollService/CreatePoll', 'request' => CreatePollRequest::class, 'response' => CreatePollResponse::class],
        'VotePoll' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LivePollService/VotePoll', 'request' => VotePollRequest::class, 'response' => VotePollResponse::class],
        'EndPoll' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LivePollService/EndPoll', 'request' => EndPollRequest::class, 'response' => EndPollResponse::class],
        'ListPolls' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LivePollService/ListPolls', 'request' => ListPollsRequest::class, 'response' => ListPollsResponse::class],
    ];

    /**
     * @param CreatePollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createPoll(CreatePollRequest|array $request, array $headers = []): CreatePollResponse
    {
        return $this->callUnary('CreatePoll', $request, CreatePollRequest::class, CreatePollResponse::class, $headers);
    }

    /**
     * @param VotePollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function votePoll(VotePollRequest|array $request, array $headers = []): VotePollResponse
    {
        return $this->callUnary('VotePoll', $request, VotePollRequest::class, VotePollResponse::class, $headers);
    }

    /**
     * @param EndPollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function endPoll(EndPollRequest|array $request, array $headers = []): EndPollResponse
    {
        return $this->callUnary('EndPoll', $request, EndPollRequest::class, EndPollResponse::class, $headers);
    }

    /**
     * @param ListPollsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPolls(ListPollsRequest|array $request, array $headers = []): ListPollsResponse
    {
        return $this->callUnary('ListPolls', $request, ListPollsRequest::class, ListPollsResponse::class, $headers);
    }
}
