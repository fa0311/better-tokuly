<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Quest\V1\GetLeaderboardRequest;
use Tokuly\Sdk\Generated\Quest\V1\GetLeaderboardResponse;
use Tokuly\Sdk\Generated\Quest\V1\GetSeasonRequest;
use Tokuly\Sdk\Generated\Quest\V1\GetSeasonResponse;
use Tokuly\Sdk\Generated\Quest\V1\ListLeaderboardsRequest;
use Tokuly\Sdk\Generated\Quest\V1\ListLeaderboardsResponse;
use Tokuly\Sdk\Generated\Quest\V1\ListSeasonResultsRequest;
use Tokuly\Sdk\Generated\Quest\V1\ListSeasonResultsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.quest.v1.LeaderboardService`.
 */
final class LeaderboardServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.quest.v1.LeaderboardService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListLeaderboards' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.LeaderboardService/ListLeaderboards', 'request' => ListLeaderboardsRequest::class, 'response' => ListLeaderboardsResponse::class],
        'GetLeaderboard' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.LeaderboardService/GetLeaderboard', 'request' => GetLeaderboardRequest::class, 'response' => GetLeaderboardResponse::class],
        'GetSeason' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.LeaderboardService/GetSeason', 'request' => GetSeasonRequest::class, 'response' => GetSeasonResponse::class],
        'ListSeasonResults' => ['kind' => 'unary', 'path' => '/tokuly.quest.v1.LeaderboardService/ListSeasonResults', 'request' => ListSeasonResultsRequest::class, 'response' => ListSeasonResultsResponse::class],
    ];

    /**
     * @param ListLeaderboardsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listLeaderboards(ListLeaderboardsRequest|array $request, array $headers = []): ListLeaderboardsResponse
    {
        return $this->callUnary('ListLeaderboards', $request, ListLeaderboardsRequest::class, ListLeaderboardsResponse::class, $headers);
    }

    /**
     * @param GetLeaderboardRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getLeaderboard(GetLeaderboardRequest|array $request, array $headers = []): GetLeaderboardResponse
    {
        return $this->callUnary('GetLeaderboard', $request, GetLeaderboardRequest::class, GetLeaderboardResponse::class, $headers);
    }

    /**
     * @param GetSeasonRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getSeason(GetSeasonRequest|array $request, array $headers = []): GetSeasonResponse
    {
        return $this->callUnary('GetSeason', $request, GetSeasonRequest::class, GetSeasonResponse::class, $headers);
    }

    /**
     * @param ListSeasonResultsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSeasonResults(ListSeasonResultsRequest|array $request, array $headers = []): ListSeasonResultsResponse
    {
        return $this->callUnary('ListSeasonResults', $request, ListSeasonResultsRequest::class, ListSeasonResultsResponse::class, $headers);
    }
}
