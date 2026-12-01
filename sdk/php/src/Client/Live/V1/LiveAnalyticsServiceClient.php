<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Live\V1\GetRealtimeStatsRequest;
use Tokuly\Sdk\Generated\Live\V1\GetRealtimeStatsResponse;
use Tokuly\Sdk\Generated\Live\V1\GetStreamAnalyticsRequest;
use Tokuly\Sdk\Generated\Live\V1\GetStreamAnalyticsResponse;
use Tokuly\Sdk\Generated\Live\V1\ListStreamReportsRequest;
use Tokuly\Sdk\Generated\Live\V1\ListStreamReportsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.live.v1.LiveAnalyticsService`.
 */
final class LiveAnalyticsServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.live.v1.LiveAnalyticsService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetRealtimeStats' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveAnalyticsService/GetRealtimeStats', 'request' => GetRealtimeStatsRequest::class, 'response' => GetRealtimeStatsResponse::class],
        'GetStreamAnalytics' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveAnalyticsService/GetStreamAnalytics', 'request' => GetStreamAnalyticsRequest::class, 'response' => GetStreamAnalyticsResponse::class],
        'ListStreamReports' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveAnalyticsService/ListStreamReports', 'request' => ListStreamReportsRequest::class, 'response' => ListStreamReportsResponse::class],
    ];

    /**
     * @param GetRealtimeStatsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getRealtimeStats(GetRealtimeStatsRequest|array $request, array $headers = []): GetRealtimeStatsResponse
    {
        return $this->callUnary('GetRealtimeStats', $request, GetRealtimeStatsRequest::class, GetRealtimeStatsResponse::class, $headers);
    }

    /**
     * @param GetStreamAnalyticsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getStreamAnalytics(GetStreamAnalyticsRequest|array $request, array $headers = []): GetStreamAnalyticsResponse
    {
        return $this->callUnary('GetStreamAnalytics', $request, GetStreamAnalyticsRequest::class, GetStreamAnalyticsResponse::class, $headers);
    }

    /**
     * @param ListStreamReportsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listStreamReports(ListStreamReportsRequest|array $request, array $headers = []): ListStreamReportsResponse
    {
        return $this->callUnary('ListStreamReports', $request, ListStreamReportsRequest::class, ListStreamReportsResponse::class, $headers);
    }
}
