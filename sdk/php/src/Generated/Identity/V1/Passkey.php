<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.Passkey`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Passkey extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.Passkey';

    public ?string $id = null;
    public ?string $name = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $last_used_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['created_at', 'createdAt', 3, 'message', 'optional', 'timestamp'],
        ['last_used_at', 'lastUsedAt', 4, 'message', 'optional', 'timestamp'],
        ];
    }
}
