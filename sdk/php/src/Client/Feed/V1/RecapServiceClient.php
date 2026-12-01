<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Feed\V1\GetRecapRequest;
use Tokuly\Sdk\Generated\Feed\V1\GetRecapResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.feed.v1.RecapService`.
 */
final class RecapServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.feed.v1.RecapService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetRecap' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.RecapService/GetRecap', 'request' => GetRecapRequest::class, 'response' => GetRecapResponse::class],
    ];

    /**
     * @param GetRecapRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getRecap(GetRecapRequest|array $request, array $headers = []): GetRecapResponse
    {
        return $this->callUnary('GetRecap', $request, GetRecapRequest::class, GetRecapResponse::class, $headers);
    }
}
