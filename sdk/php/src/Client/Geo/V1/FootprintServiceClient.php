<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Geo\V1\GetCellsRequest;
use Tokuly\Sdk\Generated\Geo\V1\GetCellsResponse;
use Tokuly\Sdk\Generated\Geo\V1\GetFootprintStatsRequest;
use Tokuly\Sdk\Generated\Geo\V1\GetFootprintStatsResponse;
use Tokuly\Sdk\Generated\Geo\V1\GetLeaderboardRequest;
use Tokuly\Sdk\Generated\Geo\V1\GetLeaderboardResponse;
use Tokuly\Sdk\Generated\Geo\V1\GetRecapRequest;
use Tokuly\Sdk\Generated\Geo\V1\GetRecapResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.geo.v1.FootprintService`.
 */
final class FootprintServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.geo.v1.FootprintService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetCells' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.FootprintService/GetCells', 'request' => GetCellsRequest::class, 'response' => GetCellsResponse::class],
        'GetStats' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.FootprintService/GetStats', 'request' => GetFootprintStatsRequest::class, 'response' => GetFootprintStatsResponse::class],
        'GetLeaderboard' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.FootprintService/GetLeaderboard', 'request' => GetLeaderboardRequest::class, 'response' => GetLeaderboardResponse::class],
        'GetRecap' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.FootprintService/GetRecap', 'request' => GetRecapRequest::class, 'response' => GetRecapResponse::class],
    ];

    /**
     * @param GetCellsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getCells(GetCellsRequest|array $request, array $headers = []): GetCellsResponse
    {
        return $this->callUnary('GetCells', $request, GetCellsRequest::class, GetCellsResponse::class, $headers);
    }

    /**
     * @param GetFootprintStatsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getStats(GetFootprintStatsRequest|array $request, array $headers = []): GetFootprintStatsResponse
    {
        return $this->callUnary('GetStats', $request, GetFootprintStatsRequest::class, GetFootprintStatsResponse::class, $headers);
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
     * @param GetRecapRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getRecap(GetRecapRequest|array $request, array $headers = []): GetRecapResponse
    {
        return $this->callUnary('GetRecap', $request, GetRecapRequest::class, GetRecapResponse::class, $headers);
    }
}
