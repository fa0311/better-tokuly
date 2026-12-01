<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Platform;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.ClientInfo`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ClientInfo extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.ClientInfo';

    /** @var string|int|null Platform name */
    public string|int|null $platform = null;
    public ?string $device_name = null;
    public ?string $app_version = null;
    public ?string $device_id = null;
    public ?string $locale = null;
    public ?string $time_zone = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['platform', 'platform', 1, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Platform::class]],
        ['device_name', 'deviceName', 2, 'string', 'optional', null],
        ['app_version', 'appVersion', 3, 'string', 'optional', null],
        ['device_id', 'deviceId', 4, 'string', 'optional', null],
        ['locale', 'locale', 5, 'string', 'optional', null],
        ['time_zone', 'timeZone', 6, 'string', 'optional', null],
        ];
    }
}
