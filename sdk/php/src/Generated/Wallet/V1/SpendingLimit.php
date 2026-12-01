<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.SpendingLimit`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SpendingLimit extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.SpendingLimit';

    public string|int|null $ceiling_yen = null;
    public string|int|null $own_limit_yen = null;
    public string|int|null $limit_yen = null;
    public string|int|null $spent_yen = null;
    public string|int|null $remaining_yen = null;
    public ?\DateTimeImmutable $resets_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['ceiling_yen', 'ceilingYen', 1, 'int64', 'optional', null],
        ['own_limit_yen', 'ownLimitYen', 2, 'int64', 'optional', null],
        ['limit_yen', 'limitYen', 3, 'int64', 'optional', null],
        ['spent_yen', 'spentYen', 4, 'int64', 'optional', null],
        ['remaining_yen', 'remainingYen', 5, 'int64', 'optional', null],
        ['resets_at', 'resetsAt', 6, 'message', 'optional', 'timestamp'],
        ];
    }
}
