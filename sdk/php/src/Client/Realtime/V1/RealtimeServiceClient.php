<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Realtime\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Realtime\V1\GetEndpointsRequest;
use Tokuly\Sdk\Generated\Realtime\V1\GetEndpointsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.realtime.v1.RealtimeService`.
 */
final class RealtimeServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.realtime.v1.RealtimeService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetEndpoints' => ['kind' => 'unary', 'path' => '/tokuly.realtime.v1.RealtimeService/GetEndpoints', 'request' => GetEndpointsRequest::class, 'response' => GetEndpointsResponse::class],
    ];

    /**
     * @param GetEndpointsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getEndpoints(GetEndpointsRequest|array $request, array $headers = []): GetEndpointsResponse
    {
        return $this->callUnary('GetEndpoints', $request, GetEndpointsRequest::class, GetEndpointsResponse::class, $headers);
    }
}
