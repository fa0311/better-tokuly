<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.TimetableChange`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class TimetableChange extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.TimetableChange';

    public ?string $id = null;
    public ?string $term_id = null;
    public ?string $date = null;
    public ?int $period = null;
    /** @var string|int|null ChangeKind name */
    public string|int|null $kind = null;
    public ?Subject $subject = null;
    public ?string $teacher = null;
    public ?string $room = null;
    public ?string $memo = null;
    public ?string $to_date = null;
    public ?int $to_period = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['term_id', 'termId', 2, 'string', 'optional', null],
        ['date', 'date', 3, 'string', 'optional', null],
        ['period', 'period', 4, 'int32', 'optional', null],
        ['kind', 'kind', 5, 'enum', 'optional', ['enum', ChangeKind::class]],
        ['subject', 'subject', 6, 'message', 'optional', ['message', Subject::class]],
        ['teacher', 'teacher', 7, 'string', 'optional', null],
        ['room', 'room', 8, 'string', 'optional', null],
        ['memo', 'memo', 9, 'string', 'optional', null],
        ['to_date', 'toDate', 10, 'string', 'optional', null],
        ['to_period', 'toPeriod', 11, 'int32', 'optional', null],
        ];
    }
}
