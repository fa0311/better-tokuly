<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.StudySession`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StudySession extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.StudySession';

    public ?string $id = null;
    /** @var string|int|null SessionState name */
    public string|int|null $state = null;
    /** @var string|int|null SessionSource name */
    public string|int|null $source = null;
    public ?Subject $subject = null;
    public ?string $memo = null;
    public ?\DateTimeImmutable $started_at = null;
    public ?\DateTimeImmutable $ended_at = null;
    public ?int $studied_seconds = null;
    public ?TimerSnapshot $timer = null;
    public ?string $room_id = null;
    public ?bool $auto_stopped = null;
    public ?int $cheer_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['state', 'state', 2, 'enum', 'optional', ['enum', SessionState::class]],
        ['source', 'source', 3, 'enum', 'optional', ['enum', SessionSource::class]],
        ['subject', 'subject', 4, 'message', 'optional', ['message', Subject::class]],
        ['memo', 'memo', 5, 'string', 'optional', null],
        ['started_at', 'startedAt', 6, 'message', 'optional', 'timestamp'],
        ['ended_at', 'endedAt', 7, 'message', 'optional', 'timestamp'],
        ['studied_seconds', 'studiedSeconds', 8, 'int32', 'optional', null],
        ['timer', 'timer', 9, 'message', 'optional', ['message', TimerSnapshot::class]],
        ['room_id', 'roomId', 10, 'string', 'optional', null],
        ['auto_stopped', 'autoStopped', 11, 'bool', 'optional', null],
        ['cheer_count', 'cheerCount', 12, 'int32', 'optional', null],
        ];
    }
}
