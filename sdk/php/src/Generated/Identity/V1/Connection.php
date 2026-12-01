<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.Connection`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Connection extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.Connection';

    public ?string $provider = null;
    public ?string $account_name = null;
    public ?\DateTimeImmutable $connected_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['provider', 'provider', 1, 'string', 'optional', null],
        ['account_name', 'accountName', 2, 'string', 'optional', null],
        ['connected_at', 'connectedAt', 3, 'message', 'optional', 'timestamp'],
        ];
    }
}
