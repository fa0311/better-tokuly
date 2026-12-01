<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.SettleTransferRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SettleTransferRequest extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.SettleTransferRequest';

    public ?string $plan_id = null;
    public ?string $from_user_id = null;
    public ?string $to_user_id = null;
    public string|int|null $amount = null;
    public ?string $currency = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['plan_id', 'planId', 1, 'string', 'optional', null],
        ['from_user_id', 'fromUserId', 2, 'string', 'optional', null],
        ['to_user_id', 'toUserId', 3, 'string', 'optional', null],
        ['amount', 'amount', 4, 'int64', 'optional', null],
        ['currency', 'currency', 5, 'string', 'optional', null],
        ];
    }
}
