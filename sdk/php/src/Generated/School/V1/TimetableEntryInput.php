<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.TimetableEntryInput`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class TimetableEntryInput extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.TimetableEntryInput';

    /** @var string|int|null Weekday name */
    public string|int|null $weekday = null;
    public ?int $period = null;
    /** @var string|int|null WeekPattern name */
    public string|int|null $week_pattern = null;
    public ?string $subject_id = null;
    public ?string $teacher = null;
    public ?string $room = null;
    public ?string $color = null;
    public ?string $memo = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['weekday', 'weekday', 1, 'enum', 'optional', ['enum', Weekday::class]],
        ['period', 'period', 2, 'int32', 'optional', null],
        ['week_pattern', 'weekPattern', 3, 'enum', 'optional', ['enum', WeekPattern::class]],
        ['subject_id', 'subjectId', 4, 'string', 'optional', null],
        ['teacher', 'teacher', 5, 'string', 'optional', null],
        ['room', 'room', 6, 'string', 'optional', null],
        ['color', 'color', 7, 'string', 'optional', null],
        ['memo', 'memo', 8, 'string', 'optional', null],
        ];
    }
}
