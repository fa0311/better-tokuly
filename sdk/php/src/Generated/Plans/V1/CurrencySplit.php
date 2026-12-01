<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.CurrencySplit`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CurrencySplit extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.CurrencySplit';

    public ?string $currency = null;
    public string|int|null $total = null;
    /** @var list<Balance> */
    public array $balances = [];
    /** @var list<Transfer> */
    public array $transfers = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['currency', 'currency', 1, 'string', 'optional', null],
        ['total', 'total', 2, 'int64', 'optional', null],
        ['balances', 'balances', 3, 'message', 'repeated', ['message', Balance::class]],
        ['transfers', 'transfers', 4, 'message', 'repeated', ['message', Transfer::class]],
        ];
    }
}
