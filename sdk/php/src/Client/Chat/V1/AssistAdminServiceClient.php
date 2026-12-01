<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Chat\V1\GetAssistInstanceRequest;
use Tokuly\Sdk\Generated\Chat\V1\GetAssistInstanceResponse;
use Tokuly\Sdk\Generated\Chat\V1\SetDefaultAssistProviderRequest;
use Tokuly\Sdk\Generated\Chat\V1\SetDefaultAssistProviderResponse;
use Tokuly\Sdk\Generated\Chat\V1\UpdateAssistProviderRequest;
use Tokuly\Sdk\Generated\Chat\V1\UpdateAssistProviderResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.chat.v1.AssistAdminService`.
 */
final class AssistAdminServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.chat.v1.AssistAdminService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetAssistInstance' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.AssistAdminService/GetAssistInstance', 'request' => GetAssistInstanceRequest::class, 'response' => GetAssistInstanceResponse::class],
        'UpdateAssistProvider' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.AssistAdminService/UpdateAssistProvider', 'request' => UpdateAssistProviderRequest::class, 'response' => UpdateAssistProviderResponse::class],
        'SetDefaultAssistProvider' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.AssistAdminService/SetDefaultAssistProvider', 'request' => SetDefaultAssistProviderRequest::class, 'response' => SetDefaultAssistProviderResponse::class],
    ];

    /**
     * @param GetAssistInstanceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getAssistInstance(GetAssistInstanceRequest|array $request, array $headers = []): GetAssistInstanceResponse
    {
        return $this->callUnary('GetAssistInstance', $request, GetAssistInstanceRequest::class, GetAssistInstanceResponse::class, $headers);
    }

    /**
     * @param UpdateAssistProviderRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateAssistProvider(UpdateAssistProviderRequest|array $request, array $headers = []): UpdateAssistProviderResponse
    {
        return $this->callUnary('UpdateAssistProvider', $request, UpdateAssistProviderRequest::class, UpdateAssistProviderResponse::class, $headers);
    }

    /**
     * @param SetDefaultAssistProviderRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setDefaultAssistProvider(SetDefaultAssistProviderRequest|array $request, array $headers = []): SetDefaultAssistProviderResponse
    {
        return $this->callUnary('SetDefaultAssistProvider', $request, SetDefaultAssistProviderRequest::class, SetDefaultAssistProviderResponse::class, $headers);
    }
}
