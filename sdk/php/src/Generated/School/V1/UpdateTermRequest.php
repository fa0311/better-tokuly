<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.UpdateTermRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateTermRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.UpdateTermRequest';

    public ?string $term_id = null;
    public ?string $name = null;
    public ?string $start_date = null;
    public ?string $end_date = null;
    public ?PeriodLayout $layout = null;
    public ?bool $alternating_weeks = null;
    public ?string $week_a_date = null;
    public ?bool $observe_public_holidays = null;
    /** @var string|int|null TimetableAudience name */
    public string|int|null $audience = null;
    public ?UserIdList $shared_with = null;
    public ?bool $current = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['term_id', 'termId', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['start_date', 'startDate', 3, 'string', 'optional', null],
        ['end_date', 'endDate', 4, 'string', 'optional', null],
        ['layout', 'layout', 5, 'message', 'optional', ['message', PeriodLayout::class]],
        ['alternating_weeks', 'alternatingWeeks', 6, 'bool', 'optional', null],
        ['week_a_date', 'weekADate', 7, 'string', 'optional', null],
        ['observe_public_holidays', 'observePublicHolidays', 8, 'bool', 'optional', null],
        ['audience', 'audience', 9, 'enum', 'optional', ['enum', TimetableAudience::class]],
        ['shared_with', 'sharedWith', 10, 'message', 'optional', ['message', UserIdList::class]],
        ['current', 'current', 11, 'bool', 'optional', null],
        ];
    }
}
