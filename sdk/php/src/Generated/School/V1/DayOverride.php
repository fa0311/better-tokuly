<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.DayOverride`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class DayOverride extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.DayOverride';

    public ?string $id = null;
    public ?string $term_id = null;
    public ?string $start_date = null;
    public ?string $end_date = null;
    /** @var string|int|null DayOverrideKind name */
    public string|int|null $kind = null;
    public ?string $name = null;
    /** @var string|int|null Weekday name */
    public string|int|null $follows_weekday = null;
    /** @var string|int|null WeekPattern name */
    public string|int|null $week_pattern = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['term_id', 'termId', 2, 'string', 'optional', null],
        ['start_date', 'startDate', 3, 'string', 'optional', null],
        ['end_date', 'endDate', 4, 'string', 'optional', null],
        ['kind', 'kind', 5, 'enum', 'optional', ['enum', DayOverrideKind::class]],
        ['name', 'name', 6, 'string', 'optional', null],
        ['follows_weekday', 'followsWeekday', 7, 'enum', 'optional', ['enum', Weekday::class]],
        ['week_pattern', 'weekPattern', 8, 'enum', 'optional', ['enum', WeekPattern::class]],
        ];
    }
}
