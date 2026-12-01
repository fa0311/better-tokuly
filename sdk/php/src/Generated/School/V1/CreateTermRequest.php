<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.CreateTermRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateTermRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.CreateTermRequest';

    public ?string $name = null;
    public ?string $start_date = null;
    public ?string $end_date = null;
    public ?PeriodLayout $layout = null;
    public ?bool $alternating_weeks = null;
    public ?string $week_a_date = null;
    public ?bool $observe_public_holidays = null;
    /** @var string|int|null TimetableAudience name */
    public string|int|null $audience = null;
    /** @var list<string> */
    public array $shared_with_user_ids = [];
    public ?bool $current = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['start_date', 'startDate', 2, 'string', 'optional', null],
        ['end_date', 'endDate', 3, 'string', 'optional', null],
        ['layout', 'layout', 4, 'message', 'optional', ['message', PeriodLayout::class]],
        ['alternating_weeks', 'alternatingWeeks', 5, 'bool', 'optional', null],
        ['week_a_date', 'weekADate', 6, 'string', 'optional', null],
        ['observe_public_holidays', 'observePublicHolidays', 7, 'bool', 'optional', null],
        ['audience', 'audience', 8, 'enum', 'optional', ['enum', TimetableAudience::class]],
        ['shared_with_user_ids', 'sharedWithUserIds', 9, 'string', 'repeated', null],
        ['current', 'current', 10, 'bool', 'optional', null],
        ];
    }
}
