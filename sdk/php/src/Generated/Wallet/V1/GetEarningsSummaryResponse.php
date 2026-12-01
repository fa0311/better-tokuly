<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.GetEarningsSummaryResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetEarningsSummaryResponse extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.GetEarningsSummaryResponse';

    public string|int|null $available = null;
    public string|int|null $pending_payout = null;
    public string|int|null $lifetime_earned = null;
    public string|int|null $lifetime_paid_out = null;
    public ?EarningsTotals $period = null;
    /** @var list<EarningsByReason> */
    public array $by_reason = [];
    /** @var list<EarningsPoint> */
    public array $series = [];
    public ?PayoutTerms $payout_terms = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['available', 'available', 1, 'int64', 'optional', null],
        ['pending_payout', 'pendingPayout', 2, 'int64', 'optional', null],
        ['lifetime_earned', 'lifetimeEarned', 3, 'int64', 'optional', null],
        ['lifetime_paid_out', 'lifetimePaidOut', 4, 'int64', 'optional', null],
        ['period', 'period', 5, 'message', 'optional', ['message', EarningsTotals::class]],
        ['by_reason', 'byReason', 6, 'message', 'repeated', ['message', EarningsByReason::class]],
        ['series', 'series', 7, 'message', 'repeated', ['message', EarningsPoint::class]],
        ['payout_terms', 'payoutTerms', 8, 'message', 'optional', ['message', PayoutTerms::class]],
        ];
    }
}
