<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.FriendTimetable`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class FriendTimetable extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.FriendTimetable';

    public ?UserSummary $user = null;
    public ?Term $term = null;
    public ?ClassNow $now = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['term', 'term', 2, 'message', 'optional', ['message', Term::class]],
        ['now', 'now', 3, 'message', 'optional', ['message', ClassNow::class]],
        ];
    }
}
