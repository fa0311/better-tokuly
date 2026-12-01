<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.CreateStudyRoomResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateStudyRoomResponse extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.CreateStudyRoomResponse';

    public ?StudyRoom $room = null;
    public ?StudySession $session = null;
    public ?int $heartbeat_interval_seconds = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['room', 'room', 1, 'message', 'optional', ['message', StudyRoom::class]],
        ['session', 'session', 2, 'message', 'optional', ['message', StudySession::class]],
        ['heartbeat_interval_seconds', 'heartbeatIntervalSeconds', 3, 'int32', 'optional', null],
        ];
    }
}
