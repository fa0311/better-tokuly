<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.AdjustBalanceRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AdjustBalanceRequest extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.AdjustBalanceRequest';

    public ?string $user_id = null;
    /** @var string|int|null LedgerAccount name */
    public string|int|null $account = null;
    public string|int|null $delta = null;
    public ?string $reason = null;
    public ?string $idempotency_key = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user_id', 'userId', 1, 'string', 'optional', null],
        ['account', 'account', 2, 'enum', 'optional', ['enum', LedgerAccount::class]],
        ['delta', 'delta', 3, 'int64', 'optional', null],
        ['reason', 'reason', 4, 'string', 'optional', null],
        ['idempotency_key', 'idempotencyKey', 5, 'string', 'optional', null],
        ];
    }
}
