<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\School\V1\GetSchoolSettingsRequest;
use Tokuly\Sdk\Generated\School\V1\GetSchoolSettingsResponse;
use Tokuly\Sdk\Generated\School\V1\UpdateSchoolSettingsRequest;
use Tokuly\Sdk\Generated\School\V1\UpdateSchoolSettingsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.school.v1.SchoolService`.
 */
final class SchoolServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.school.v1.SchoolService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetSchoolSettings' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.SchoolService/GetSchoolSettings', 'request' => GetSchoolSettingsRequest::class, 'response' => GetSchoolSettingsResponse::class],
        'UpdateSchoolSettings' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.SchoolService/UpdateSchoolSettings', 'request' => UpdateSchoolSettingsRequest::class, 'response' => UpdateSchoolSettingsResponse::class],
    ];

    /**
     * @param GetSchoolSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getSchoolSettings(GetSchoolSettingsRequest|array $request, array $headers = []): GetSchoolSettingsResponse
    {
        return $this->callUnary('GetSchoolSettings', $request, GetSchoolSettingsRequest::class, GetSchoolSettingsResponse::class, $headers);
    }

    /**
     * @param UpdateSchoolSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateSchoolSettings(UpdateSchoolSettingsRequest|array $request, array $headers = []): UpdateSchoolSettingsResponse
    {
        return $this->callUnary('UpdateSchoolSettings', $request, UpdateSchoolSettingsRequest::class, UpdateSchoolSettingsResponse::class, $headers);
    }
}
