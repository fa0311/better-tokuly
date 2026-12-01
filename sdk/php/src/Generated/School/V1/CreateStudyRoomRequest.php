<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.CreateStudyRoomRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateStudyRoomRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.CreateStudyRoomRequest';

    public ?string $title = null;
    /** @var string|int|null RoomAudience name */
    public string|int|null $audience = null;
    /** @var string|int|null StudyMode name */
    public string|int|null $mode = null;
    public ?PomodoroConfig $pomodoro = null;
    public ?int $member_cap = null;
    public ?string $subject_id = null;
    /** @var list<string> */
    public array $invite_user_ids = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['title', 'title', 1, 'string', 'optional', null],
        ['audience', 'audience', 2, 'enum', 'optional', ['enum', RoomAudience::class]],
        ['mode', 'mode', 3, 'enum', 'optional', ['enum', StudyMode::class]],
        ['pomodoro', 'pomodoro', 4, 'message', 'optional', ['message', PomodoroConfig::class]],
        ['member_cap', 'memberCap', 5, 'int32', 'optional', null],
        ['subject_id', 'subjectId', 6, 'string', 'optional', null],
        ['invite_user_ids', 'inviteUserIds', 7, 'string', 'repeated', null],
        ];
    }
}
