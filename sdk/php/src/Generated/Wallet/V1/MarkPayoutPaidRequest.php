<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.MarkPayoutPaidRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class MarkPayoutPaidRequest extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.MarkPayoutPaidRequest';

    public ?string $payout_id = null;
    public ?string $payment_reference = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['payout_id', 'payoutId', 1, 'string', 'optional', null],
        ['payment_reference', 'paymentReference', 2, 'string', 'optional', null],
        ];
    }
}
