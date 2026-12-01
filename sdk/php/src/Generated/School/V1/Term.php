<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Timestamps;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.Term`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Term extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.Term';

    public ?string $id = null;
    public ?string $owner_id = null;
    public ?string $name = null;
    public ?string $start_date = null;
    public ?string $end_date = null;
    public ?bool $current = null;
    public ?PeriodLayout $layout = null;
    public ?bool $alternating_weeks = null;
    public ?string $week_a_date = null;
    public ?bool $observe_public_holidays = null;
    /** @var string|int|null TimetableAudience name */
    public string|int|null $audience = null;
    /** @var list<UserSummary> */
    public array $shared_with = [];
    public ?UserSummary $copied_from = null;
    public ?int $entry_count = null;
    public ?Timestamps $timestamps = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['owner_id', 'ownerId', 2, 'string', 'optional', null],
        ['name', 'name', 3, 'string', 'optional', null],
        ['start_date', 'startDate', 4, 'string', 'optional', null],
        ['end_date', 'endDate', 5, 'string', 'optional', null],
        ['current', 'current', 6, 'bool', 'optional', null],
        ['layout', 'layout', 7, 'message', 'optional', ['message', PeriodLayout::class]],
        ['alternating_weeks', 'alternatingWeeks', 8, 'bool', 'optional', null],
        ['week_a_date', 'weekADate', 9, 'string', 'optional', null],
        ['observe_public_holidays', 'observePublicHolidays', 10, 'bool', 'optional', null],
        ['audience', 'audience', 11, 'enum', 'optional', ['enum', TimetableAudience::class]],
        ['shared_with', 'sharedWith', 12, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['copied_from', 'copiedFrom', 13, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['entry_count', 'entryCount', 14, 'int32', 'optional', null],
        ['timestamps', 'timestamps', 15, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Timestamps::class]],
        ];
    }
}
