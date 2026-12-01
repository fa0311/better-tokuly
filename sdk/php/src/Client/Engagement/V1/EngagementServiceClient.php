<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Engagement\V1\BatchGetEngagementRequest;
use Tokuly\Sdk\Generated\Engagement\V1\BatchGetEngagementResponse;
use Tokuly\Sdk\Generated\Engagement\V1\GetEngagementRequest;
use Tokuly\Sdk\Generated\Engagement\V1\GetEngagementResponse;
use Tokuly\Sdk\Generated\Engagement\V1\GetShareStatsRequest;
use Tokuly\Sdk\Generated\Engagement\V1\GetShareStatsResponse;
use Tokuly\Sdk\Generated\Engagement\V1\RecordShareRequest;
use Tokuly\Sdk\Generated\Engagement\V1\RecordShareResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.engagement.v1.EngagementService`.
 */
final class EngagementServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.engagement.v1.EngagementService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetEngagement' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.EngagementService/GetEngagement', 'request' => GetEngagementRequest::class, 'response' => GetEngagementResponse::class],
        'BatchGetEngagement' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.EngagementService/BatchGetEngagement', 'request' => BatchGetEngagementRequest::class, 'response' => BatchGetEngagementResponse::class],
        'RecordShare' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.EngagementService/RecordShare', 'request' => RecordShareRequest::class, 'response' => RecordShareResponse::class],
        'GetShareStats' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.EngagementService/GetShareStats', 'request' => GetShareStatsRequest::class, 'response' => GetShareStatsResponse::class],
    ];

    /**
     * @param GetEngagementRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getEngagement(GetEngagementRequest|array $request, array $headers = []): GetEngagementResponse
    {
        return $this->callUnary('GetEngagement', $request, GetEngagementRequest::class, GetEngagementResponse::class, $headers);
    }

    /**
     * @param BatchGetEngagementRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function batchGetEngagement(BatchGetEngagementRequest|array $request, array $headers = []): BatchGetEngagementResponse
    {
        return $this->callUnary('BatchGetEngagement', $request, BatchGetEngagementRequest::class, BatchGetEngagementResponse::class, $headers);
    }

    /**
     * @param RecordShareRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function recordShare(RecordShareRequest|array $request, array $headers = []): RecordShareResponse
    {
        return $this->callUnary('RecordShare', $request, RecordShareRequest::class, RecordShareResponse::class, $headers);
    }

    /**
     * @param GetShareStatsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getShareStats(GetShareStatsRequest|array $request, array $headers = []): GetShareStatsResponse
    {
        return $this->callUnary('GetShareStats', $request, GetShareStatsRequest::class, GetShareStatsResponse::class, $headers);
    }
}
