<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Admin\V1\AddCaseNoteRequest;
use Tokuly\Sdk\Generated\Admin\V1\AddCaseNoteResponse;
use Tokuly\Sdk\Generated\Admin\V1\AssignCaseRequest;
use Tokuly\Sdk\Generated\Admin\V1\AssignCaseResponse;
use Tokuly\Sdk\Generated\Admin\V1\GetCaseRequest;
use Tokuly\Sdk\Generated\Admin\V1\GetCaseResponse;
use Tokuly\Sdk\Generated\Admin\V1\GetReportedProfileRequest;
use Tokuly\Sdk\Generated\Admin\V1\GetReportedProfileResponse;
use Tokuly\Sdk\Generated\Admin\V1\ListCaseReportsRequest;
use Tokuly\Sdk\Generated\Admin\V1\ListCaseReportsResponse;
use Tokuly\Sdk\Generated\Admin\V1\ListCasesRequest;
use Tokuly\Sdk\Generated\Admin\V1\ListCasesResponse;
use Tokuly\Sdk\Generated\Admin\V1\ListModerationActionsRequest;
use Tokuly\Sdk\Generated\Admin\V1\ListModerationActionsResponse;
use Tokuly\Sdk\Generated\Admin\V1\ReopenCaseRequest;
use Tokuly\Sdk\Generated\Admin\V1\ReopenCaseResponse;
use Tokuly\Sdk\Generated\Admin\V1\ResolveCaseRequest;
use Tokuly\Sdk\Generated\Admin\V1\ResolveCaseResponse;
use Tokuly\Sdk\Generated\Admin\V1\TakedownContentRequest;
use Tokuly\Sdk\Generated\Admin\V1\TakedownContentResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.admin.v1.ModerationService`.
 */
final class ModerationServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.admin.v1.ModerationService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListCases' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.ModerationService/ListCases', 'request' => ListCasesRequest::class, 'response' => ListCasesResponse::class],
        'GetCase' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.ModerationService/GetCase', 'request' => GetCaseRequest::class, 'response' => GetCaseResponse::class],
        'GetReportedProfile' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.ModerationService/GetReportedProfile', 'request' => GetReportedProfileRequest::class, 'response' => GetReportedProfileResponse::class],
        'ListCaseReports' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.ModerationService/ListCaseReports', 'request' => ListCaseReportsRequest::class, 'response' => ListCaseReportsResponse::class],
        'AssignCase' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.ModerationService/AssignCase', 'request' => AssignCaseRequest::class, 'response' => AssignCaseResponse::class],
        'AddCaseNote' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.ModerationService/AddCaseNote', 'request' => AddCaseNoteRequest::class, 'response' => AddCaseNoteResponse::class],
        'ResolveCase' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.ModerationService/ResolveCase', 'request' => ResolveCaseRequest::class, 'response' => ResolveCaseResponse::class],
        'ReopenCase' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.ModerationService/ReopenCase', 'request' => ReopenCaseRequest::class, 'response' => ReopenCaseResponse::class],
        'TakedownContent' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.ModerationService/TakedownContent', 'request' => TakedownContentRequest::class, 'response' => TakedownContentResponse::class],
        'ListModerationActions' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.ModerationService/ListModerationActions', 'request' => ListModerationActionsRequest::class, 'response' => ListModerationActionsResponse::class],
    ];

    /**
     * @param ListCasesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listCases(ListCasesRequest|array $request, array $headers = []): ListCasesResponse
    {
        return $this->callUnary('ListCases', $request, ListCasesRequest::class, ListCasesResponse::class, $headers);
    }

    /**
     * @param GetCaseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getCase(GetCaseRequest|array $request, array $headers = []): GetCaseResponse
    {
        return $this->callUnary('GetCase', $request, GetCaseRequest::class, GetCaseResponse::class, $headers);
    }

    /**
     * @param GetReportedProfileRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getReportedProfile(GetReportedProfileRequest|array $request, array $headers = []): GetReportedProfileResponse
    {
        return $this->callUnary('GetReportedProfile', $request, GetReportedProfileRequest::class, GetReportedProfileResponse::class, $headers);
    }

    /**
     * @param ListCaseReportsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listCaseReports(ListCaseReportsRequest|array $request, array $headers = []): ListCaseReportsResponse
    {
        return $this->callUnary('ListCaseReports', $request, ListCaseReportsRequest::class, ListCaseReportsResponse::class, $headers);
    }

    /**
     * @param AssignCaseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function assignCase(AssignCaseRequest|array $request, array $headers = []): AssignCaseResponse
    {
        return $this->callUnary('AssignCase', $request, AssignCaseRequest::class, AssignCaseResponse::class, $headers);
    }

    /**
     * @param AddCaseNoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addCaseNote(AddCaseNoteRequest|array $request, array $headers = []): AddCaseNoteResponse
    {
        return $this->callUnary('AddCaseNote', $request, AddCaseNoteRequest::class, AddCaseNoteResponse::class, $headers);
    }

    /**
     * @param ResolveCaseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function resolveCase(ResolveCaseRequest|array $request, array $headers = []): ResolveCaseResponse
    {
        return $this->callUnary('ResolveCase', $request, ResolveCaseRequest::class, ResolveCaseResponse::class, $headers);
    }

    /**
     * @param ReopenCaseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reopenCase(ReopenCaseRequest|array $request, array $headers = []): ReopenCaseResponse
    {
        return $this->callUnary('ReopenCase', $request, ReopenCaseRequest::class, ReopenCaseResponse::class, $headers);
    }

    /**
     * @param TakedownContentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function takedownContent(TakedownContentRequest|array $request, array $headers = []): TakedownContentResponse
    {
        return $this->callUnary('TakedownContent', $request, TakedownContentRequest::class, TakedownContentResponse::class, $headers);
    }

    /**
     * @param ListModerationActionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listModerationActions(ListModerationActionsRequest|array $request, array $headers = []): ListModerationActionsResponse
    {
        return $this->callUnary('ListModerationActions', $request, ListModerationActionsRequest::class, ListModerationActionsResponse::class, $headers);
    }
}
