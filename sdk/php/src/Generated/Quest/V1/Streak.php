<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.Streak`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Streak extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.Streak';

    public ?UserSummary $friend = null;
    public ?int $days = null;
    public ?int $best_days = null;
    /** @var string|int|null StreakState name */
    public string|int|null $state = null;
    /** @var string|int|null StreakTurn name */
    public string|int|null $waiting_on = null;
    public ?\DateTimeImmutable $expires_at = null;
    public ?int $next_milestone = null;
    public ?string $started_on = null;
    public ?int $lost_days = null;
    public ?\DateTimeImmutable $lost_at = null;
    public ?\DateTimeImmutable $restorable_until = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['friend', 'friend', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['days', 'days', 2, 'int32', 'optional', null],
        ['best_days', 'bestDays', 3, 'int32', 'optional', null],
        ['state', 'state', 4, 'enum', 'optional', ['enum', StreakState::class]],
        ['waiting_on', 'waitingOn', 5, 'enum', 'optional', ['enum', StreakTurn::class]],
        ['expires_at', 'expiresAt', 6, 'message', 'optional', 'timestamp'],
        ['next_milestone', 'nextMilestone', 7, 'int32', 'optional', null],
        ['started_on', 'startedOn', 8, 'string', 'optional', null],
        ['lost_days', 'lostDays', 9, 'int32', 'optional', null],
        ['lost_at', 'lostAt', 10, 'message', 'optional', 'timestamp'],
        ['restorable_until', 'restorableUntil', 11, 'message', 'optional', 'timestamp'],
        ];
    }
}
