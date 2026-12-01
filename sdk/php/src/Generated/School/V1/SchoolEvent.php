<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.SchoolEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SchoolEvent extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.SchoolEvent';

    public ?StudySession $session = null;
    public ?FriendStudying $friend_studying = null;
    public ?StudyCheer $cheer = null;
    public ?StudyRoom $room_invitation = null;
    public ?RoomLeft $room_left = null;
    public ?TimerSnapshot $room_timer = null;
    public ?RoomMember $room_member_joined = null;
    public ?RoomMemberLeft $room_member_left = null;
    public ?RoomMember $room_member_updated = null;
    public ?RoomReactionSent $room_reaction = null;
    public ?StudyRoom $room_updated = null;
    public ?RoomClosed $room_closed = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['session', 'session', 1, 'message', 'optional', ['message', StudySession::class]],
        ['friend_studying', 'friendStudying', 2, 'message', 'optional', ['message', FriendStudying::class]],
        ['cheer', 'cheer', 3, 'message', 'optional', ['message', StudyCheer::class]],
        ['room_invitation', 'roomInvitation', 4, 'message', 'optional', ['message', StudyRoom::class]],
        ['room_left', 'roomLeft', 5, 'message', 'optional', ['message', RoomLeft::class]],
        ['room_timer', 'roomTimer', 10, 'message', 'optional', ['message', TimerSnapshot::class]],
        ['room_member_joined', 'roomMemberJoined', 11, 'message', 'optional', ['message', RoomMember::class]],
        ['room_member_left', 'roomMemberLeft', 12, 'message', 'optional', ['message', RoomMemberLeft::class]],
        ['room_member_updated', 'roomMemberUpdated', 13, 'message', 'optional', ['message', RoomMember::class]],
        ['room_reaction', 'roomReaction', 14, 'message', 'optional', ['message', RoomReactionSent::class]],
        ['room_updated', 'roomUpdated', 15, 'message', 'optional', ['message', StudyRoom::class]],
        ['room_closed', 'roomClosed', 16, 'message', 'optional', ['message', RoomClosed::class]],
        ];
    }
}
