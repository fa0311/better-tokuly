<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Admin\V1\CreateFlagRequest;
use Tokuly\Sdk\Generated\Admin\V1\CreateFlagResponse;
use Tokuly\Sdk\Generated\Admin\V1\DeleteFlagRequest;
use Tokuly\Sdk\Generated\Admin\V1\DeleteFlagResponse;
use Tokuly\Sdk\Generated\Admin\V1\EvaluateFlagsRequest;
use Tokuly\Sdk\Generated\Admin\V1\EvaluateFlagsResponse;
use Tokuly\Sdk\Generated\Admin\V1\ListFlagsRequest;
use Tokuly\Sdk\Generated\Admin\V1\ListFlagsResponse;
use Tokuly\Sdk\Generated\Admin\V1\UpdateFlagRequest;
use Tokuly\Sdk\Generated\Admin\V1\UpdateFlagResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.admin.v1.FeatureFlagService`.
 */
final class FeatureFlagServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.admin.v1.FeatureFlagService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListFlags' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.FeatureFlagService/ListFlags', 'request' => ListFlagsRequest::class, 'response' => ListFlagsResponse::class],
        'CreateFlag' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.FeatureFlagService/CreateFlag', 'request' => CreateFlagRequest::class, 'response' => CreateFlagResponse::class],
        'UpdateFlag' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.FeatureFlagService/UpdateFlag', 'request' => UpdateFlagRequest::class, 'response' => UpdateFlagResponse::class],
        'DeleteFlag' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.FeatureFlagService/DeleteFlag', 'request' => DeleteFlagRequest::class, 'response' => DeleteFlagResponse::class],
        'EvaluateFlags' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.FeatureFlagService/EvaluateFlags', 'request' => EvaluateFlagsRequest::class, 'response' => EvaluateFlagsResponse::class],
    ];

    /**
     * @param ListFlagsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFlags(ListFlagsRequest|array $request, array $headers = []): ListFlagsResponse
    {
        return $this->callUnary('ListFlags', $request, ListFlagsRequest::class, ListFlagsResponse::class, $headers);
    }

    /**
     * @param CreateFlagRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createFlag(CreateFlagRequest|array $request, array $headers = []): CreateFlagResponse
    {
        return $this->callUnary('CreateFlag', $request, CreateFlagRequest::class, CreateFlagResponse::class, $headers);
    }

    /**
     * @param UpdateFlagRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateFlag(UpdateFlagRequest|array $request, array $headers = []): UpdateFlagResponse
    {
        return $this->callUnary('UpdateFlag', $request, UpdateFlagRequest::class, UpdateFlagResponse::class, $headers);
    }

    /**
     * @param DeleteFlagRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteFlag(DeleteFlagRequest|array $request, array $headers = []): DeleteFlagResponse
    {
        return $this->callUnary('DeleteFlag', $request, DeleteFlagRequest::class, DeleteFlagResponse::class, $headers);
    }

    /**
     * @param EvaluateFlagsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function evaluateFlags(EvaluateFlagsRequest|array $request, array $headers = []): EvaluateFlagsResponse
    {
        return $this->callUnary('EvaluateFlags', $request, EvaluateFlagsRequest::class, EvaluateFlagsResponse::class, $headers);
    }
}
