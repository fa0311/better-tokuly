<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.RoomMember`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class RoomMember extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.RoomMember';

    public ?UserSummary $user = null;
    public ?SubjectLabel $subject = null;
    public ?\DateTimeImmutable $joined_at = null;
    public ?int $studied_seconds = null;
    public ?bool $host = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['subject', 'subject', 2, 'message', 'optional', ['message', SubjectLabel::class]],
        ['joined_at', 'joinedAt', 3, 'message', 'optional', 'timestamp'],
        ['studied_seconds', 'studiedSeconds', 4, 'int32', 'optional', null],
        ['host', 'host', 5, 'bool', 'optional', null],
        ];
    }
}
