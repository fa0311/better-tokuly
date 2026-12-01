<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.GetUserWalletResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetUserWalletResponse extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.GetUserWalletResponse';

    public ?UserSummary $user = null;
    public ?Balance $balance = null;
    public string|int|null $pending_payout = null;
    public string|int|null $lifetime_earned = null;
    public string|int|null $lifetime_paid_out = null;
    public string|int|null $lifetime_purchased = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['balance', 'balance', 2, 'message', 'optional', ['message', Balance::class]],
        ['pending_payout', 'pendingPayout', 3, 'int64', 'optional', null],
        ['lifetime_earned', 'lifetimeEarned', 4, 'int64', 'optional', null],
        ['lifetime_paid_out', 'lifetimePaidOut', 5, 'int64', 'optional', null],
        ['lifetime_purchased', 'lifetimePurchased', 6, 'int64', 'optional', null],
        ];
    }
}
