<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.DailyBonus`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class DailyBonus extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.DailyBonus';

    public ?bool $claimable = null;
    public ?int $streak = null;
    public string|int|null $next_coins = null;
    public ?int $next_cycle_day = null;
    public ?\DateTimeImmutable $next_claim_at = null;
    /** @var list<string|int> */
    public array $cycle = [];
    public ?int $longest_streak = null;
    public ?int $total_claims = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['claimable', 'claimable', 1, 'bool', 'optional', null],
        ['streak', 'streak', 2, 'int32', 'optional', null],
        ['next_coins', 'nextCoins', 3, 'int64', 'optional', null],
        ['next_cycle_day', 'nextCycleDay', 4, 'int32', 'optional', null],
        ['next_claim_at', 'nextClaimAt', 5, 'message', 'optional', 'timestamp'],
        ['cycle', 'cycle', 6, 'int64', 'repeated', null],
        ['longest_streak', 'longestStreak', 7, 'int32', 'optional', null],
        ['total_claims', 'totalClaims', 8, 'int32', 'optional', null],
        ];
    }
}
