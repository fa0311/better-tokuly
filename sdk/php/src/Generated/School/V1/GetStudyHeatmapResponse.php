<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.GetStudyHeatmapResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetStudyHeatmapResponse extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.GetStudyHeatmapResponse';

    public ?string $start_date = null;
    public ?string $end_date = null;
    /** @var list<DayTotal> */
    public array $days = [];
    public ?int $max_seconds = null;
    public ?int $total_seconds = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['start_date', 'startDate', 1, 'string', 'optional', null],
        ['end_date', 'endDate', 2, 'string', 'optional', null],
        ['days', 'days', 3, 'message', 'repeated', ['message', DayTotal::class]],
        ['max_seconds', 'maxSeconds', 4, 'int32', 'optional', null],
        ['total_seconds', 'totalSeconds', 5, 'int32', 'optional', null],
        ];
    }
}
