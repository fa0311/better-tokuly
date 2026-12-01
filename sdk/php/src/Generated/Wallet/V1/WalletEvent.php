<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.WalletEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class WalletEvent extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.WalletEvent';

    public ?BalanceChanged $balance_changed = null;
    public ?Purchase $purchase_updated = null;
    public ?PayoutRequest $payout_updated = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['balance_changed', 'balanceChanged', 1, 'message', 'optional', ['message', BalanceChanged::class]],
        ['purchase_updated', 'purchaseUpdated', 2, 'message', 'optional', ['message', Purchase::class]],
        ['payout_updated', 'payoutUpdated', 3, 'message', 'optional', ['message', PayoutRequest::class]],
        ];
    }
}
