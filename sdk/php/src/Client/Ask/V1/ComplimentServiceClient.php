<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Ask\V1\BuyHintRequest;
use Tokuly\Sdk\Generated\Ask\V1\BuyHintResponse;
use Tokuly\Sdk\Generated\Ask\V1\GetFlameSummaryRequest;
use Tokuly\Sdk\Generated\Ask\V1\GetFlameSummaryResponse;
use Tokuly\Sdk\Generated\Ask\V1\GetRoundRequest;
use Tokuly\Sdk\Generated\Ask\V1\GetRoundResponse;
use Tokuly\Sdk\Generated\Ask\V1\GetTopFlamesRequest;
use Tokuly\Sdk\Generated\Ask\V1\GetTopFlamesResponse;
use Tokuly\Sdk\Generated\Ask\V1\ListFlamesRequest;
use Tokuly\Sdk\Generated\Ask\V1\ListFlamesResponse;
use Tokuly\Sdk\Generated\Ask\V1\MarkFlamesSeenRequest;
use Tokuly\Sdk\Generated\Ask\V1\MarkFlamesSeenResponse;
use Tokuly\Sdk\Generated\Ask\V1\ShufflePollRequest;
use Tokuly\Sdk\Generated\Ask\V1\ShufflePollResponse;
use Tokuly\Sdk\Generated\Ask\V1\SkipPollRequest;
use Tokuly\Sdk\Generated\Ask\V1\SkipPollResponse;
use Tokuly\Sdk\Generated\Ask\V1\VoteRequest;
use Tokuly\Sdk\Generated\Ask\V1\VoteResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.ask.v1.ComplimentService`.
 */
final class ComplimentServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.ask.v1.ComplimentService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetRound' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.ComplimentService/GetRound', 'request' => GetRoundRequest::class, 'response' => GetRoundResponse::class],
        'Vote' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.ComplimentService/Vote', 'request' => VoteRequest::class, 'response' => VoteResponse::class],
        'SkipPoll' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.ComplimentService/SkipPoll', 'request' => SkipPollRequest::class, 'response' => SkipPollResponse::class],
        'ShufflePoll' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.ComplimentService/ShufflePoll', 'request' => ShufflePollRequest::class, 'response' => ShufflePollResponse::class],
        'ListFlames' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.ComplimentService/ListFlames', 'request' => ListFlamesRequest::class, 'response' => ListFlamesResponse::class],
        'GetFlameSummary' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.ComplimentService/GetFlameSummary', 'request' => GetFlameSummaryRequest::class, 'response' => GetFlameSummaryResponse::class],
        'MarkFlamesSeen' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.ComplimentService/MarkFlamesSeen', 'request' => MarkFlamesSeenRequest::class, 'response' => MarkFlamesSeenResponse::class],
        'BuyHint' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.ComplimentService/BuyHint', 'request' => BuyHintRequest::class, 'response' => BuyHintResponse::class],
        'GetTopFlames' => ['kind' => 'unary', 'path' => '/tokuly.ask.v1.ComplimentService/GetTopFlames', 'request' => GetTopFlamesRequest::class, 'response' => GetTopFlamesResponse::class],
    ];

    /**
     * @param GetRoundRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getRound(GetRoundRequest|array $request, array $headers = []): GetRoundResponse
    {
        return $this->callUnary('GetRound', $request, GetRoundRequest::class, GetRoundResponse::class, $headers);
    }

    /**
     * @param VoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function vote(VoteRequest|array $request, array $headers = []): VoteResponse
    {
        return $this->callUnary('Vote', $request, VoteRequest::class, VoteResponse::class, $headers);
    }

    /**
     * @param SkipPollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function skipPoll(SkipPollRequest|array $request, array $headers = []): SkipPollResponse
    {
        return $this->callUnary('SkipPoll', $request, SkipPollRequest::class, SkipPollResponse::class, $headers);
    }

    /**
     * @param ShufflePollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function shufflePoll(ShufflePollRequest|array $request, array $headers = []): ShufflePollResponse
    {
        return $this->callUnary('ShufflePoll', $request, ShufflePollRequest::class, ShufflePollResponse::class, $headers);
    }

    /**
     * @param ListFlamesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFlames(ListFlamesRequest|array $request, array $headers = []): ListFlamesResponse
    {
        return $this->callUnary('ListFlames', $request, ListFlamesRequest::class, ListFlamesResponse::class, $headers);
    }

    /**
     * @param GetFlameSummaryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getFlameSummary(GetFlameSummaryRequest|array $request, array $headers = []): GetFlameSummaryResponse
    {
        return $this->callUnary('GetFlameSummary', $request, GetFlameSummaryRequest::class, GetFlameSummaryResponse::class, $headers);
    }

    /**
     * @param MarkFlamesSeenRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function markFlamesSeen(MarkFlamesSeenRequest|array $request, array $headers = []): MarkFlamesSeenResponse
    {
        return $this->callUnary('MarkFlamesSeen', $request, MarkFlamesSeenRequest::class, MarkFlamesSeenResponse::class, $headers);
    }

    /**
     * @param BuyHintRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function buyHint(BuyHintRequest|array $request, array $headers = []): BuyHintResponse
    {
        return $this->callUnary('BuyHint', $request, BuyHintRequest::class, BuyHintResponse::class, $headers);
    }

    /**
     * @param GetTopFlamesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getTopFlames(GetTopFlamesRequest|array $request, array $headers = []): GetTopFlamesResponse
    {
        return $this->callUnary('GetTopFlames', $request, GetTopFlamesRequest::class, GetTopFlamesResponse::class, $headers);
    }
}
