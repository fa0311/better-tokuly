<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.CreateSubjectRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateSubjectRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.CreateSubjectRequest';

    public ?string $name = null;
    public ?string $short_name = null;
    public ?string $color = null;
    public ?string $emoji = null;
    public ?string $teacher = null;
    public ?string $room = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['short_name', 'shortName', 2, 'string', 'optional', null],
        ['color', 'color', 3, 'string', 'optional', null],
        ['emoji', 'emoji', 4, 'string', 'optional', null],
        ['teacher', 'teacher', 5, 'string', 'optional', null],
        ['room', 'room', 6, 'string', 'optional', null],
        ];
    }
}
