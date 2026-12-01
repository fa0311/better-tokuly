<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Dev\V1\GetMethodRequest;
use Tokuly\Sdk\Generated\Dev\V1\GetMethodResponse;
use Tokuly\Sdk\Generated\Dev\V1\ListServicesRequest;
use Tokuly\Sdk\Generated\Dev\V1\ListServicesResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.dev.v1.ReferenceService`.
 */
final class ReferenceServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.dev.v1.ReferenceService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListServices' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.ReferenceService/ListServices', 'request' => ListServicesRequest::class, 'response' => ListServicesResponse::class],
        'GetMethod' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.ReferenceService/GetMethod', 'request' => GetMethodRequest::class, 'response' => GetMethodResponse::class],
    ];

    /**
     * @param ListServicesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listServices(ListServicesRequest|array $request, array $headers = []): ListServicesResponse
    {
        return $this->callUnary('ListServices', $request, ListServicesRequest::class, ListServicesResponse::class, $headers);
    }

    /**
     * @param GetMethodRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getMethod(GetMethodRequest|array $request, array $headers = []): GetMethodResponse
    {
        return $this->callUnary('GetMethod', $request, GetMethodRequest::class, GetMethodResponse::class, $headers);
    }
}
