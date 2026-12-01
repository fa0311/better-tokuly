<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Admin\V1\ExportServerSettingsRequest;
use Tokuly\Sdk\Generated\Admin\V1\ExportServerSettingsResponse;
use Tokuly\Sdk\Generated\Admin\V1\ListServerSettingChangesRequest;
use Tokuly\Sdk\Generated\Admin\V1\ListServerSettingChangesResponse;
use Tokuly\Sdk\Generated\Admin\V1\ListServerSettingsRequest;
use Tokuly\Sdk\Generated\Admin\V1\ListServerSettingsResponse;
use Tokuly\Sdk\Generated\Admin\V1\UpdateServerSettingRequest;
use Tokuly\Sdk\Generated\Admin\V1\UpdateServerSettingResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.admin.v1.ServerSettingsService`.
 */
final class ServerSettingsServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.admin.v1.ServerSettingsService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListServerSettings' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.ServerSettingsService/ListServerSettings', 'request' => ListServerSettingsRequest::class, 'response' => ListServerSettingsResponse::class],
        'UpdateServerSetting' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.ServerSettingsService/UpdateServerSetting', 'request' => UpdateServerSettingRequest::class, 'response' => UpdateServerSettingResponse::class],
        'ExportServerSettings' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.ServerSettingsService/ExportServerSettings', 'request' => ExportServerSettingsRequest::class, 'response' => ExportServerSettingsResponse::class],
        'ListServerSettingChanges' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.ServerSettingsService/ListServerSettingChanges', 'request' => ListServerSettingChangesRequest::class, 'response' => ListServerSettingChangesResponse::class],
    ];

    /**
     * @param ListServerSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listServerSettings(ListServerSettingsRequest|array $request, array $headers = []): ListServerSettingsResponse
    {
        return $this->callUnary('ListServerSettings', $request, ListServerSettingsRequest::class, ListServerSettingsResponse::class, $headers);
    }

    /**
     * @param UpdateServerSettingRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateServerSetting(UpdateServerSettingRequest|array $request, array $headers = []): UpdateServerSettingResponse
    {
        return $this->callUnary('UpdateServerSetting', $request, UpdateServerSettingRequest::class, UpdateServerSettingResponse::class, $headers);
    }

    /**
     * @param ExportServerSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function exportServerSettings(ExportServerSettingsRequest|array $request, array $headers = []): ExportServerSettingsResponse
    {
        return $this->callUnary('ExportServerSettings', $request, ExportServerSettingsRequest::class, ExportServerSettingsResponse::class, $headers);
    }

    /**
     * @param ListServerSettingChangesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listServerSettingChanges(ListServerSettingChangesRequest|array $request, array $headers = []): ListServerSettingChangesResponse
    {
        return $this->callUnary('ListServerSettingChanges', $request, ListServerSettingChangesRequest::class, ListServerSettingChangesResponse::class, $headers);
    }
}
