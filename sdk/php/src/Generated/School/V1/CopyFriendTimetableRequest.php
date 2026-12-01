<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.CopyFriendTimetableRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CopyFriendTimetableRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.CopyFriendTimetableRequest';

    public ?string $user_id = null;
    public ?string $term_id = null;
    public ?string $target_term_id = null;
    public ?string $name = null;
    public ?bool $overwrite = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user_id', 'userId', 1, 'string', 'optional', null],
        ['term_id', 'termId', 2, 'string', 'optional', null],
        ['target_term_id', 'targetTermId', 3, 'string', 'optional', null],
        ['name', 'name', 4, 'string', 'optional', null],
        ['overwrite', 'overwrite', 5, 'bool', 'optional', null],
        ];
    }
}
