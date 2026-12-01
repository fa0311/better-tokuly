<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.StudyProgress`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StudyProgress extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.StudyProgress';

    public ?string $date = null;
    public ?int $today_seconds = null;
    public ?int $goal_minutes = null;
    public ?bool $goal_reached = null;
    public ?int $streak_days = null;
    public ?int $longest_streak_days = null;
    public ?int $week_seconds = null;
    public string|int|null $total_seconds = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['date', 'date', 1, 'string', 'optional', null],
        ['today_seconds', 'todaySeconds', 2, 'int32', 'optional', null],
        ['goal_minutes', 'goalMinutes', 3, 'int32', 'optional', null],
        ['goal_reached', 'goalReached', 4, 'bool', 'optional', null],
        ['streak_days', 'streakDays', 5, 'int32', 'optional', null],
        ['longest_streak_days', 'longestStreakDays', 6, 'int32', 'optional', null],
        ['week_seconds', 'weekSeconds', 7, 'int32', 'optional', null],
        ['total_seconds', 'totalSeconds', 8, 'int64', 'optional', null],
        ];
    }
}
