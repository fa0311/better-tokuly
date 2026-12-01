<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Federation\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Federation\V1\ListInstanceActionsRequest;
use Tokuly\Sdk\Generated\Federation\V1\ListInstanceActionsResponse;
use Tokuly\Sdk\Generated\Federation\V1\ListInstancesRequest;
use Tokuly\Sdk\Generated\Federation\V1\ListInstancesResponse;
use Tokuly\Sdk\Generated\Federation\V1\SetInstancePolicyRequest;
use Tokuly\Sdk\Generated\Federation\V1\SetInstancePolicyResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.federation.v1.FederationAdminService`.
 */
final class FederationAdminServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.federation.v1.FederationAdminService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListInstances' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationAdminService/ListInstances', 'request' => ListInstancesRequest::class, 'response' => ListInstancesResponse::class],
        'SetInstancePolicy' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationAdminService/SetInstancePolicy', 'request' => SetInstancePolicyRequest::class, 'response' => SetInstancePolicyResponse::class],
        'ListInstanceActions' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationAdminService/ListInstanceActions', 'request' => ListInstanceActionsRequest::class, 'response' => ListInstanceActionsResponse::class],
    ];

    /**
     * @param ListInstancesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listInstances(ListInstancesRequest|array $request, array $headers = []): ListInstancesResponse
    {
        return $this->callUnary('ListInstances', $request, ListInstancesRequest::class, ListInstancesResponse::class, $headers);
    }

    /**
     * @param SetInstancePolicyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setInstancePolicy(SetInstancePolicyRequest|array $request, array $headers = []): SetInstancePolicyResponse
    {
        return $this->callUnary('SetInstancePolicy', $request, SetInstancePolicyRequest::class, SetInstancePolicyResponse::class, $headers);
    }

    /**
     * @param ListInstanceActionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listInstanceActions(ListInstanceActionsRequest|array $request, array $headers = []): ListInstanceActionsResponse
    {
        return $this->callUnary('ListInstanceActions', $request, ListInstanceActionsRequest::class, ListInstanceActionsResponse::class, $headers);
    }
}
