<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.SendStudyRoomReactionRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SendStudyRoomReactionRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.SendStudyRoomReactionRequest';

    /** @var string|int|null RoomReaction name */
    public string|int|null $reaction = null;
    public ?string $to_user_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['reaction', 'reaction', 1, 'enum', 'optional', ['enum', RoomReaction::class]],
        ['to_user_id', 'toUserId', 2, 'string', 'optional', null],
        ];
    }
}
