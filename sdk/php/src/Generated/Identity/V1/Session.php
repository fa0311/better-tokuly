<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.Session`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Session extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.Session';

    public ?string $id = null;
    public ?ClientInfo $client = null;
    public ?string $ip = null;
    public ?string $location = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $last_active_at = null;
    public ?bool $current = null;
    public ?bool $added_by_switch = null;
    public ?bool $parked = null;
    public ?\DateTimeImmutable $last_switched_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['client', 'client', 2, 'message', 'optional', ['message', ClientInfo::class]],
        ['ip', 'ip', 3, 'string', 'optional', null],
        ['location', 'location', 4, 'string', 'optional', null],
        ['created_at', 'createdAt', 5, 'message', 'optional', 'timestamp'],
        ['last_active_at', 'lastActiveAt', 6, 'message', 'optional', 'timestamp'],
        ['current', 'current', 7, 'bool', 'optional', null],
        ['added_by_switch', 'addedBySwitch', 8, 'bool', 'optional', null],
        ['parked', 'parked', 9, 'bool', 'optional', null],
        ['last_switched_at', 'lastSwitchedAt', 10, 'message', 'optional', 'timestamp'],
        ];
    }
}
