<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.Settlement`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Settlement extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.Settlement';

    public ?string $id = null;
    public ?string $plan_id = null;
    public ?string $from_user_id = null;
    public ?string $to_user_id = null;
    public string|int|null $amount = null;
    public ?string $currency = null;
    public ?string $recorded_by_user_id = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $removed_at = null;
    public ?string $removed_by_user_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['plan_id', 'planId', 2, 'string', 'optional', null],
        ['from_user_id', 'fromUserId', 3, 'string', 'optional', null],
        ['to_user_id', 'toUserId', 4, 'string', 'optional', null],
        ['amount', 'amount', 5, 'int64', 'optional', null],
        ['currency', 'currency', 6, 'string', 'optional', null],
        ['recorded_by_user_id', 'recordedByUserId', 7, 'string', 'optional', null],
        ['created_at', 'createdAt', 8, 'message', 'optional', 'timestamp'],
        ['removed_at', 'removedAt', 9, 'message', 'optional', 'timestamp'],
        ['removed_by_user_id', 'removedByUserId', 10, 'string', 'optional', null],
        ];
    }
}
