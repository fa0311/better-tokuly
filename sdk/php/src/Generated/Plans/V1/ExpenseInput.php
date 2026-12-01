<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.ExpenseInput`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ExpenseInput extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.ExpenseInput';

    public ?string $title = null;
    public string|int|null $amount = null;
    public ?string $currency = null;
    public ?string $paid_by_user_id = null;
    /** @var string|int|null SplitMethod name */
    public string|int|null $method = null;
    /** @var list<ExpenseShare> */
    public array $shares = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['title', 'title', 1, 'string', 'optional', null],
        ['amount', 'amount', 2, 'int64', 'optional', null],
        ['currency', 'currency', 3, 'string', 'optional', null],
        ['paid_by_user_id', 'paidByUserId', 4, 'string', 'optional', null],
        ['method', 'method', 5, 'enum', 'optional', ['enum', SplitMethod::class]],
        ['shares', 'shares', 6, 'message', 'repeated', ['message', ExpenseShare::class]],
        ];
    }
}
