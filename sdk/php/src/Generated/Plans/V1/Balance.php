<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.Balance`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Balance extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.Balance';

    public ?string $user_id = null;
    public string|int|null $paid = null;
    public string|int|null $owed = null;
    public string|int|null $sent = null;
    public string|int|null $received = null;
    public string|int|null $net = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user_id', 'userId', 1, 'string', 'optional', null],
        ['paid', 'paid', 2, 'int64', 'optional', null],
        ['owed', 'owed', 3, 'int64', 'optional', null],
        ['sent', 'sent', 4, 'int64', 'optional', null],
        ['received', 'received', 5, 'int64', 'optional', null],
        ['net', 'net', 6, 'int64', 'optional', null],
        ];
    }
}
