<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Admin\V1\GetServerStatsRequest;
use Tokuly\Sdk\Generated\Admin\V1\GetServerStatsResponse;
use Tokuly\Sdk\Generated\Admin\V1\ListAuditLogRequest;
use Tokuly\Sdk\Generated\Admin\V1\ListAuditLogResponse;
use Tokuly\Sdk\Generated\Admin\V1\ListDeadLettersRequest;
use Tokuly\Sdk\Generated\Admin\V1\ListDeadLettersResponse;
use Tokuly\Sdk\Generated\Admin\V1\RedriveDeadLettersRequest;
use Tokuly\Sdk\Generated\Admin\V1\RedriveDeadLettersResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.admin.v1.SystemService`.
 */
final class SystemServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.admin.v1.SystemService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetServerStats' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.SystemService/GetServerStats', 'request' => GetServerStatsRequest::class, 'response' => GetServerStatsResponse::class],
        'ListAuditLog' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.SystemService/ListAuditLog', 'request' => ListAuditLogRequest::class, 'response' => ListAuditLogResponse::class],
        'ListDeadLetters' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.SystemService/ListDeadLetters', 'request' => ListDeadLettersRequest::class, 'response' => ListDeadLettersResponse::class],
        'RedriveDeadLetters' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.SystemService/RedriveDeadLetters', 'request' => RedriveDeadLettersRequest::class, 'response' => RedriveDeadLettersResponse::class],
    ];

    /**
     * @param GetServerStatsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getServerStats(GetServerStatsRequest|array $request, array $headers = []): GetServerStatsResponse
    {
        return $this->callUnary('GetServerStats', $request, GetServerStatsRequest::class, GetServerStatsResponse::class, $headers);
    }

    /**
     * @param ListAuditLogRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listAuditLog(ListAuditLogRequest|array $request, array $headers = []): ListAuditLogResponse
    {
        return $this->callUnary('ListAuditLog', $request, ListAuditLogRequest::class, ListAuditLogResponse::class, $headers);
    }

    /**
     * @param ListDeadLettersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listDeadLetters(ListDeadLettersRequest|array $request, array $headers = []): ListDeadLettersResponse
    {
        return $this->callUnary('ListDeadLetters', $request, ListDeadLettersRequest::class, ListDeadLettersResponse::class, $headers);
    }

    /**
     * @param RedriveDeadLettersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function redriveDeadLetters(RedriveDeadLettersRequest|array $request, array $headers = []): RedriveDeadLettersResponse
    {
        return $this->callUnary('RedriveDeadLetters', $request, RedriveDeadLettersRequest::class, RedriveDeadLettersResponse::class, $headers);
    }
}
