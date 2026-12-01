<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Shorts\V1\GetChannelShortsAnalyticsRequest;
use Tokuly\Sdk\Generated\Shorts\V1\GetChannelShortsAnalyticsResponse;
use Tokuly\Sdk\Generated\Shorts\V1\GetShortAnalyticsRequest;
use Tokuly\Sdk\Generated\Shorts\V1\GetShortAnalyticsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.shorts.v1.ShortAnalyticsService`.
 */
final class ShortAnalyticsServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.shorts.v1.ShortAnalyticsService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetShortAnalytics' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortAnalyticsService/GetShortAnalytics', 'request' => GetShortAnalyticsRequest::class, 'response' => GetShortAnalyticsResponse::class],
        'GetChannelShortsAnalytics' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortAnalyticsService/GetChannelShortsAnalytics', 'request' => GetChannelShortsAnalyticsRequest::class, 'response' => GetChannelShortsAnalyticsResponse::class],
    ];

    /**
     * @param GetShortAnalyticsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getShortAnalytics(GetShortAnalyticsRequest|array $request, array $headers = []): GetShortAnalyticsResponse
    {
        return $this->callUnary('GetShortAnalytics', $request, GetShortAnalyticsRequest::class, GetShortAnalyticsResponse::class, $headers);
    }

    /**
     * @param GetChannelShortsAnalyticsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getChannelShortsAnalytics(GetChannelShortsAnalyticsRequest|array $request, array $headers = []): GetChannelShortsAnalyticsResponse
    {
        return $this->callUnary('GetChannelShortsAnalytics', $request, GetChannelShortsAnalyticsRequest::class, GetChannelShortsAnalyticsResponse::class, $headers);
    }
}
