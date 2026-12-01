<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.TimerSnapshot`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class TimerSnapshot extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.TimerSnapshot';

    /** @var string|int|null StudyMode name */
    public string|int|null $mode = null;
    public ?PomodoroConfig $pomodoro = null;
    /** @var string|int|null TimerState name */
    public string|int|null $state = null;
    /** @var string|int|null TimerPhase name */
    public string|int|null $phase = null;
    public ?int $round = null;
    public ?\DateTimeImmutable $phase_started_at = null;
    public ?\DateTimeImmutable $phase_ends_at = null;
    public ?int $phase_remaining_seconds = null;
    public ?int $elapsed_seconds = null;
    public ?\DateTimeImmutable $server_time = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['mode', 'mode', 1, 'enum', 'optional', ['enum', StudyMode::class]],
        ['pomodoro', 'pomodoro', 2, 'message', 'optional', ['message', PomodoroConfig::class]],
        ['state', 'state', 3, 'enum', 'optional', ['enum', TimerState::class]],
        ['phase', 'phase', 4, 'enum', 'optional', ['enum', TimerPhase::class]],
        ['round', 'round', 5, 'int32', 'optional', null],
        ['phase_started_at', 'phaseStartedAt', 6, 'message', 'optional', 'timestamp'],
        ['phase_ends_at', 'phaseEndsAt', 7, 'message', 'optional', 'timestamp'],
        ['phase_remaining_seconds', 'phaseRemainingSeconds', 8, 'int32', 'optional', null],
        ['elapsed_seconds', 'elapsedSeconds', 9, 'int32', 'optional', null],
        ['server_time', 'serverTime', 10, 'message', 'optional', 'timestamp'],
        ];
    }
}
