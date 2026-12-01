<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Dev\V1\GetUsageRequest;
use Tokuly\Sdk\Generated\Dev\V1\GetUsageResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.dev.v1.UsageService`.
 */
final class UsageServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.dev.v1.UsageService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetUsage' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.UsageService/GetUsage', 'request' => GetUsageRequest::class, 'response' => GetUsageResponse::class],
    ];

    /**
     * @param GetUsageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getUsage(GetUsageRequest|array $request, array $headers = []): GetUsageResponse
    {
        return $this->callUnary('GetUsage', $request, GetUsageRequest::class, GetUsageResponse::class, $headers);
    }
}
