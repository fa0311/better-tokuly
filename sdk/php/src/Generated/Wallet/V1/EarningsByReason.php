<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.EarningsByReason`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class EarningsByReason extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.EarningsByReason';

    public ?string $reason = null;
    public ?string $label = null;
    public ?EarningsTotals $totals = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['reason', 'reason', 1, 'string', 'optional', null],
        ['label', 'label', 2, 'string', 'optional', null],
        ['totals', 'totals', 3, 'message', 'optional', ['message', EarningsTotals::class]],
        ];
    }
}
