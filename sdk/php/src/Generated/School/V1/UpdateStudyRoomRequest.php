<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.UpdateStudyRoomRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateStudyRoomRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.UpdateStudyRoomRequest';

    public ?string $room_id = null;
    public ?string $title = null;
    /** @var string|int|null RoomAudience name */
    public string|int|null $audience = null;
    public ?int $member_cap = null;
    /** @var string|int|null StudyMode name */
    public string|int|null $mode = null;
    public ?PomodoroConfig $pomodoro = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['room_id', 'roomId', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'string', 'optional', null],
        ['audience', 'audience', 3, 'enum', 'optional', ['enum', RoomAudience::class]],
        ['member_cap', 'memberCap', 4, 'int32', 'optional', null],
        ['mode', 'mode', 5, 'enum', 'optional', ['enum', StudyMode::class]],
        ['pomodoro', 'pomodoro', 6, 'message', 'optional', ['message', PomodoroConfig::class]],
        ];
    }
}
