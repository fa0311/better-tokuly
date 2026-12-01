<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.StartDeviceLoginResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StartDeviceLoginResponse extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.StartDeviceLoginResponse';

    public ?string $device_code = null;
    public ?string $user_code = null;
    public ?string $verification_url = null;
    public ?int $expires_in_seconds = null;
    public ?int $poll_interval_seconds = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['device_code', 'deviceCode', 1, 'string', 'optional', null],
        ['user_code', 'userCode', 2, 'string', 'optional', null],
        ['verification_url', 'verificationUrl', 3, 'string', 'optional', null],
        ['expires_in_seconds', 'expiresInSeconds', 4, 'int32', 'optional', null],
        ['poll_interval_seconds', 'pollIntervalSeconds', 5, 'int32', 'optional', null],
        ];
    }
}
