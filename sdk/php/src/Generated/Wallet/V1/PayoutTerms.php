<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.PayoutTerms`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PayoutTerms extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.PayoutTerms';

    public string|int|null $min_coins = null;
    public ?string $currency = null;
    public string|int|null $minor_per_100_coins = null;
    public ?int $platform_fee_percent = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['min_coins', 'minCoins', 1, 'int64', 'optional', null],
        ['currency', 'currency', 2, 'string', 'optional', null],
        ['minor_per_100_coins', 'minorPer100Coins', 3, 'int64', 'optional', null],
        ['platform_fee_percent', 'platformFeePercent', 4, 'int32', 'optional', null],
        ];
    }
}
