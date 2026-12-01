<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.ApiMethod`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ApiMethod extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.ApiMethod';

    public ?string $name = null;
    public ?string $service = null;
    public ?string $path = null;
    public ?string $description = null;
    public ?string $request_type = null;
    public ?string $response_type = null;
    public ?bool $client_streaming = null;
    public ?bool $server_streaming = null;
    /** @var string|int|null ApiAccess name */
    public string|int|null $access = null;
    public ?string $scope = null;
    public ?string $request_schema = null;
    public ?string $response_schema = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['service', 'service', 2, 'string', 'optional', null],
        ['path', 'path', 3, 'string', 'optional', null],
        ['description', 'description', 4, 'string', 'optional', null],
        ['request_type', 'requestType', 5, 'string', 'optional', null],
        ['response_type', 'responseType', 6, 'string', 'optional', null],
        ['client_streaming', 'clientStreaming', 7, 'bool', 'optional', null],
        ['server_streaming', 'serverStreaming', 8, 'bool', 'optional', null],
        ['access', 'access', 9, 'enum', 'optional', ['enum', ApiAccess::class]],
        ['scope', 'scope', 10, 'string', 'optional', null],
        ['request_schema', 'requestSchema', 11, 'string', 'optional', null],
        ['response_schema', 'responseSchema', 12, 'string', 'optional', null],
        ];
    }
}
