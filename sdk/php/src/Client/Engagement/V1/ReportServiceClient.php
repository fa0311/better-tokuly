<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Engagement\V1\CreateReportRequest;
use Tokuly\Sdk\Generated\Engagement\V1\CreateReportResponse;
use Tokuly\Sdk\Generated\Engagement\V1\ListMyReportsRequest;
use Tokuly\Sdk\Generated\Engagement\V1\ListMyReportsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.engagement.v1.ReportService`.
 */
final class ReportServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.engagement.v1.ReportService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateReport' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.ReportService/CreateReport', 'request' => CreateReportRequest::class, 'response' => CreateReportResponse::class],
        'ListMyReports' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.ReportService/ListMyReports', 'request' => ListMyReportsRequest::class, 'response' => ListMyReportsResponse::class],
    ];

    /**
     * @param CreateReportRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createReport(CreateReportRequest|array $request, array $headers = []): CreateReportResponse
    {
        return $this->callUnary('CreateReport', $request, CreateReportRequest::class, CreateReportResponse::class, $headers);
    }

    /**
     * @param ListMyReportsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMyReports(ListMyReportsRequest|array $request, array $headers = []): ListMyReportsResponse
    {
        return $this->callUnary('ListMyReports', $request, ListMyReportsRequest::class, ListMyReportsResponse::class, $headers);
    }
}
