<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.TimetableDay`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class TimetableDay extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.TimetableDay';

    public ?string $date = null;
    /** @var string|int|null Weekday name */
    public string|int|null $weekday = null;
    /** @var string|int|null DayKind name */
    public string|int|null $kind = null;
    public ?string $term_id = null;
    public ?string $term_name = null;
    public ?string $label = null;
    /** @var string|int|null WeekPattern name */
    public string|int|null $week_pattern = null;
    /** @var string|int|null Weekday name */
    public string|int|null $follows_weekday = null;
    /** @var list<ScheduledClass> */
    public array $classes = [];
    /** @var list<Period> */
    public array $periods = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['date', 'date', 1, 'string', 'optional', null],
        ['weekday', 'weekday', 2, 'enum', 'optional', ['enum', Weekday::class]],
        ['kind', 'kind', 3, 'enum', 'optional', ['enum', DayKind::class]],
        ['term_id', 'termId', 4, 'string', 'optional', null],
        ['term_name', 'termName', 5, 'string', 'optional', null],
        ['label', 'label', 6, 'string', 'optional', null],
        ['week_pattern', 'weekPattern', 7, 'enum', 'optional', ['enum', WeekPattern::class]],
        ['follows_weekday', 'followsWeekday', 8, 'enum', 'optional', ['enum', Weekday::class]],
        ['classes', 'classes', 9, 'message', 'repeated', ['message', ScheduledClass::class]],
        ['periods', 'periods', 10, 'message', 'repeated', ['message', Period::class]],
        ];
    }
}
