<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Timestamps;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.Subject`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Subject extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.Subject';

    public ?string $id = null;
    public ?string $name = null;
    public ?string $short_name = null;
    public ?string $color = null;
    public ?string $emoji = null;
    public ?string $teacher = null;
    public ?string $room = null;
    public ?bool $archived = null;
    public ?Timestamps $timestamps = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['short_name', 'shortName', 3, 'string', 'optional', null],
        ['color', 'color', 4, 'string', 'optional', null],
        ['emoji', 'emoji', 5, 'string', 'optional', null],
        ['teacher', 'teacher', 6, 'string', 'optional', null],
        ['room', 'room', 7, 'string', 'optional', null],
        ['archived', 'archived', 8, 'bool', 'optional', null],
        ['timestamps', 'timestamps', 9, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Timestamps::class]],
        ];
    }
}
