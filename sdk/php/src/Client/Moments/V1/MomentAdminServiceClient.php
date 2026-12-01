<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Moments\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Moments\V1\ListPromptRegionsRequest;
use Tokuly\Sdk\Generated\Moments\V1\ListPromptRegionsResponse;
use Tokuly\Sdk\Generated\Moments\V1\SendPromptNowRequest;
use Tokuly\Sdk\Generated\Moments\V1\SendPromptNowResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.moments.v1.MomentAdminService`.
 */
final class MomentAdminServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.moments.v1.MomentAdminService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListPromptRegions' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentAdminService/ListPromptRegions', 'request' => ListPromptRegionsRequest::class, 'response' => ListPromptRegionsResponse::class],
        'SendPromptNow' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentAdminService/SendPromptNow', 'request' => SendPromptNowRequest::class, 'response' => SendPromptNowResponse::class],
    ];

    /**
     * @param ListPromptRegionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPromptRegions(ListPromptRegionsRequest|array $request, array $headers = []): ListPromptRegionsResponse
    {
        return $this->callUnary('ListPromptRegions', $request, ListPromptRegionsRequest::class, ListPromptRegionsResponse::class, $headers);
    }

    /**
     * @param SendPromptNowRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function sendPromptNow(SendPromptNowRequest|array $request, array $headers = []): SendPromptNowResponse
    {
        return $this->callUnary('SendPromptNow', $request, SendPromptNowRequest::class, SendPromptNowResponse::class, $headers);
    }
}
