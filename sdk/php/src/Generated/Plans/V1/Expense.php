<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.Expense`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Expense extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.Expense';

    public ?string $id = null;
    public ?string $plan_id = null;
    public ?string $title = null;
    public string|int|null $amount = null;
    public ?string $currency = null;
    public ?string $paid_by_user_id = null;
    /** @var string|int|null SplitMethod name */
    public string|int|null $method = null;
    /** @var list<ExpenseShare> */
    public array $shares = [];
    public ?string $created_by_user_id = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['plan_id', 'planId', 2, 'string', 'optional', null],
        ['title', 'title', 3, 'string', 'optional', null],
        ['amount', 'amount', 4, 'int64', 'optional', null],
        ['currency', 'currency', 5, 'string', 'optional', null],
        ['paid_by_user_id', 'paidByUserId', 6, 'string', 'optional', null],
        ['method', 'method', 7, 'enum', 'optional', ['enum', SplitMethod::class]],
        ['shares', 'shares', 8, 'message', 'repeated', ['message', ExpenseShare::class]],
        ['created_by_user_id', 'createdByUserId', 9, 'string', 'optional', null],
        ['created_at', 'createdAt', 10, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 11, 'message', 'optional', 'timestamp'],
        ];
    }
}
