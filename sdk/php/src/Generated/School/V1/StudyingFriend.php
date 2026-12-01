<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.StudyingFriend`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StudyingFriend extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.StudyingFriend';

    public ?UserSummary $user = null;
    public ?string $session_id = null;
    /** @var string|int|null SessionState name */
    public string|int|null $state = null;
    public ?SubjectLabel $subject = null;
    public ?\DateTimeImmutable $started_at = null;
    public ?int $studied_seconds = null;
    /** @var string|int|null TimerPhase name */
    public string|int|null $phase = null;
    public ?string $room_id = null;
    public ?string $room_title = null;
    public ?\DateTimeImmutable $server_time = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['session_id', 'sessionId', 2, 'string', 'optional', null],
        ['state', 'state', 3, 'enum', 'optional', ['enum', SessionState::class]],
        ['subject', 'subject', 4, 'message', 'optional', ['message', SubjectLabel::class]],
        ['started_at', 'startedAt', 5, 'message', 'optional', 'timestamp'],
        ['studied_seconds', 'studiedSeconds', 6, 'int32', 'optional', null],
        ['phase', 'phase', 7, 'enum', 'optional', ['enum', TimerPhase::class]],
        ['room_id', 'roomId', 8, 'string', 'optional', null],
        ['room_title', 'roomTitle', 9, 'string', 'optional', null],
        ['server_time', 'serverTime', 10, 'message', 'optional', 'timestamp'],
        ];
    }
}
