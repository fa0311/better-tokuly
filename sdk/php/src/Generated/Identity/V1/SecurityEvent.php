<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.SecurityEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SecurityEvent extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.SecurityEvent';

    public ?string $id = null;
    public ?string $type = null;
    public ?string $ip = null;
    public ?string $device_name = null;
    public ?string $location = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['type', 'type', 2, 'string', 'optional', null],
        ['ip', 'ip', 3, 'string', 'optional', null],
        ['device_name', 'deviceName', 4, 'string', 'optional', null],
        ['location', 'location', 5, 'string', 'optional', null],
        ['created_at', 'createdAt', 6, 'message', 'optional', 'timestamp'],
        ];
    }
}
