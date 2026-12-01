<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.GetStudySummaryResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetStudySummaryResponse extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.GetStudySummaryResponse';

    public ?string $start_date = null;
    public ?string $end_date = null;
    public ?int $total_seconds = null;
    public ?int $previous_total_seconds = null;
    /** @var list<DayTotal> */
    public array $days = [];
    /** @var list<SubjectTotal> */
    public array $subjects = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['start_date', 'startDate', 1, 'string', 'optional', null],
        ['end_date', 'endDate', 2, 'string', 'optional', null],
        ['total_seconds', 'totalSeconds', 3, 'int32', 'optional', null],
        ['previous_total_seconds', 'previousTotalSeconds', 4, 'int32', 'optional', null],
        ['days', 'days', 5, 'message', 'repeated', ['message', DayTotal::class]],
        ['subjects', 'subjects', 6, 'message', 'repeated', ['message', SubjectTotal::class]],
        ];
    }
}
