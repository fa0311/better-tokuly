<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.CreateTimetableChangeRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateTimetableChangeRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.CreateTimetableChangeRequest';

    public ?string $term_id = null;
    public ?string $date = null;
    public ?int $period = null;
    /** @var string|int|null ChangeKind name */
    public string|int|null $kind = null;
    public ?string $subject_id = null;
    public ?string $teacher = null;
    public ?string $room = null;
    public ?string $memo = null;
    public ?string $to_date = null;
    public ?int $to_period = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['term_id', 'termId', 1, 'string', 'optional', null],
        ['date', 'date', 2, 'string', 'optional', null],
        ['period', 'period', 3, 'int32', 'optional', null],
        ['kind', 'kind', 4, 'enum', 'optional', ['enum', ChangeKind::class]],
        ['subject_id', 'subjectId', 5, 'string', 'optional', null],
        ['teacher', 'teacher', 6, 'string', 'optional', null],
        ['room', 'room', 7, 'string', 'optional', null],
        ['memo', 'memo', 8, 'string', 'optional', null],
        ['to_date', 'toDate', 9, 'string', 'optional', null],
        ['to_period', 'toPeriod', 10, 'int32', 'optional', null],
        ];
    }
}
