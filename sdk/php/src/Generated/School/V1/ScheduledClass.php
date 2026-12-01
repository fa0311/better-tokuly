<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.ScheduledClass`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ScheduledClass extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.ScheduledClass';

    public ?string $date = null;
    public ?int $period = null;
    public ?\DateTimeImmutable $starts_at = null;
    public ?\DateTimeImmutable $ends_at = null;
    public ?int $start_minute = null;
    public ?int $end_minute = null;
    /** @var string|int|null ClassStatus name */
    public string|int|null $status = null;
    public ?Subject $subject = null;
    public ?string $teacher = null;
    public ?string $room = null;
    public ?string $color = null;
    public ?string $memo = null;
    public ?string $entry_id = null;
    public ?string $change_id = null;
    public ?string $other_date = null;
    public ?int $other_period = null;
    public ?Subject $original_subject = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['date', 'date', 1, 'string', 'optional', null],
        ['period', 'period', 2, 'int32', 'optional', null],
        ['starts_at', 'startsAt', 3, 'message', 'optional', 'timestamp'],
        ['ends_at', 'endsAt', 4, 'message', 'optional', 'timestamp'],
        ['start_minute', 'startMinute', 5, 'int32', 'optional', null],
        ['end_minute', 'endMinute', 6, 'int32', 'optional', null],
        ['status', 'status', 7, 'enum', 'optional', ['enum', ClassStatus::class]],
        ['subject', 'subject', 8, 'message', 'optional', ['message', Subject::class]],
        ['teacher', 'teacher', 9, 'string', 'optional', null],
        ['room', 'room', 10, 'string', 'optional', null],
        ['color', 'color', 11, 'string', 'optional', null],
        ['memo', 'memo', 12, 'string', 'optional', null],
        ['entry_id', 'entryId', 13, 'string', 'optional', null],
        ['change_id', 'changeId', 14, 'string', 'optional', null],
        ['other_date', 'otherDate', 15, 'string', 'optional', null],
        ['other_period', 'otherPeriod', 16, 'int32', 'optional', null],
        ['original_subject', 'originalSubject', 17, 'message', 'optional', ['message', Subject::class]],
        ];
    }
}
