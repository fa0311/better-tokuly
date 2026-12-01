<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Video\V1\GetChannelAnalyticsRequest;
use Tokuly\Sdk\Generated\Video\V1\GetChannelAnalyticsResponse;
use Tokuly\Sdk\Generated\Video\V1\GetRealtimeAnalyticsRequest;
use Tokuly\Sdk\Generated\Video\V1\GetRealtimeAnalyticsResponse;
use Tokuly\Sdk\Generated\Video\V1\GetVideoAnalyticsRequest;
use Tokuly\Sdk\Generated\Video\V1\GetVideoAnalyticsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.video.v1.StudioAnalyticsService`.
 */
final class StudioAnalyticsServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.video.v1.StudioAnalyticsService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetChannelAnalytics' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.StudioAnalyticsService/GetChannelAnalytics', 'request' => GetChannelAnalyticsRequest::class, 'response' => GetChannelAnalyticsResponse::class],
        'GetVideoAnalytics' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.StudioAnalyticsService/GetVideoAnalytics', 'request' => GetVideoAnalyticsRequest::class, 'response' => GetVideoAnalyticsResponse::class],
        'GetRealtimeAnalytics' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.StudioAnalyticsService/GetRealtimeAnalytics', 'request' => GetRealtimeAnalyticsRequest::class, 'response' => GetRealtimeAnalyticsResponse::class],
    ];

    /**
     * @param GetChannelAnalyticsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getChannelAnalytics(GetChannelAnalyticsRequest|array $request, array $headers = []): GetChannelAnalyticsResponse
    {
        return $this->callUnary('GetChannelAnalytics', $request, GetChannelAnalyticsRequest::class, GetChannelAnalyticsResponse::class, $headers);
    }

    /**
     * @param GetVideoAnalyticsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getVideoAnalytics(GetVideoAnalyticsRequest|array $request, array $headers = []): GetVideoAnalyticsResponse
    {
        return $this->callUnary('GetVideoAnalytics', $request, GetVideoAnalyticsRequest::class, GetVideoAnalyticsResponse::class, $headers);
    }

    /**
     * @param GetRealtimeAnalyticsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getRealtimeAnalytics(GetRealtimeAnalyticsRequest|array $request, array $headers = []): GetRealtimeAnalyticsResponse
    {
        return $this->callUnary('GetRealtimeAnalytics', $request, GetRealtimeAnalyticsRequest::class, GetRealtimeAnalyticsResponse::class, $headers);
    }
}
