<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.PlanTime`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PlanTime extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.PlanTime';

    public ?\DateTimeImmutable $start_at = null;
    public ?string $start_date = null;
    public ?\DateTimeImmutable $end_at = null;
    public ?string $end_date = null;
    public ?string $time_zone = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['start_at', 'startAt', 1, 'message', 'optional', 'timestamp'],
        ['start_date', 'startDate', 2, 'string', 'optional', null],
        ['end_at', 'endAt', 3, 'message', 'optional', 'timestamp'],
        ['end_date', 'endDate', 4, 'string', 'optional', null],
        ['time_zone', 'timeZone', 5, 'string', 'optional', null],
        ];
    }
}
