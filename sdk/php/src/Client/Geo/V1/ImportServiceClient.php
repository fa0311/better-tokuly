<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Geo\V1\CancelImportRequest;
use Tokuly\Sdk\Generated\Geo\V1\CancelImportResponse;
use Tokuly\Sdk\Generated\Geo\V1\GetImportRequest;
use Tokuly\Sdk\Generated\Geo\V1\GetImportResponse;
use Tokuly\Sdk\Generated\Geo\V1\ListImportsRequest;
use Tokuly\Sdk\Generated\Geo\V1\ListImportsResponse;
use Tokuly\Sdk\Generated\Geo\V1\SetImportSharedRequest;
use Tokuly\Sdk\Generated\Geo\V1\SetImportSharedResponse;
use Tokuly\Sdk\Generated\Geo\V1\StartImportRequest;
use Tokuly\Sdk\Generated\Geo\V1\StartImportResponse;
use Tokuly\Sdk\Generated\Geo\V1\UndoImportRequest;
use Tokuly\Sdk\Generated\Geo\V1\UndoImportResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.geo.v1.ImportService`.
 */
final class ImportServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.geo.v1.ImportService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'StartImport' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.ImportService/StartImport', 'request' => StartImportRequest::class, 'response' => StartImportResponse::class],
        'GetImport' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.ImportService/GetImport', 'request' => GetImportRequest::class, 'response' => GetImportResponse::class],
        'ListImports' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.ImportService/ListImports', 'request' => ListImportsRequest::class, 'response' => ListImportsResponse::class],
        'SetImportShared' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.ImportService/SetImportShared', 'request' => SetImportSharedRequest::class, 'response' => SetImportSharedResponse::class],
        'CancelImport' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.ImportService/CancelImport', 'request' => CancelImportRequest::class, 'response' => CancelImportResponse::class],
        'UndoImport' => ['kind' => 'unary', 'path' => '/tokuly.geo.v1.ImportService/UndoImport', 'request' => UndoImportRequest::class, 'response' => UndoImportResponse::class],
    ];

    /**
     * @param StartImportRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function startImport(StartImportRequest|array $request, array $headers = []): StartImportResponse
    {
        return $this->callUnary('StartImport', $request, StartImportRequest::class, StartImportResponse::class, $headers);
    }

    /**
     * @param GetImportRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getImport(GetImportRequest|array $request, array $headers = []): GetImportResponse
    {
        return $this->callUnary('GetImport', $request, GetImportRequest::class, GetImportResponse::class, $headers);
    }

    /**
     * @param ListImportsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listImports(ListImportsRequest|array $request, array $headers = []): ListImportsResponse
    {
        return $this->callUnary('ListImports', $request, ListImportsRequest::class, ListImportsResponse::class, $headers);
    }

    /**
     * @param SetImportSharedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setImportShared(SetImportSharedRequest|array $request, array $headers = []): SetImportSharedResponse
    {
        return $this->callUnary('SetImportShared', $request, SetImportSharedRequest::class, SetImportSharedResponse::class, $headers);
    }

    /**
     * @param CancelImportRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function cancelImport(CancelImportRequest|array $request, array $headers = []): CancelImportResponse
    {
        return $this->callUnary('CancelImport', $request, CancelImportRequest::class, CancelImportResponse::class, $headers);
    }

    /**
     * @param UndoImportRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function undoImport(UndoImportRequest|array $request, array $headers = []): UndoImportResponse
    {
        return $this->callUnary('UndoImport', $request, UndoImportRequest::class, UndoImportResponse::class, $headers);
    }
}
