<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.EarningsTotals`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class EarningsTotals extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.EarningsTotals';

    public string|int|null $gross = null;
    public string|int|null $fee = null;
    public string|int|null $net = null;
    public ?int $count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['gross', 'gross', 1, 'int64', 'optional', null],
        ['fee', 'fee', 2, 'int64', 'optional', null],
        ['net', 'net', 3, 'int64', 'optional', null],
        ['count', 'count', 4, 'int32', 'optional', null],
        ];
    }
}
