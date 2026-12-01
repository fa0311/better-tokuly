<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.PlanRsvpChanged`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PlanRsvpChanged extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.PlanRsvpChanged';

    public ?string $plan_id = null;
    public ?string $user_id = null;
    /** @var string|int|null Rsvp name */
    public string|int|null $rsvp = null;
    public ?PlanCounts $counts = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['plan_id', 'planId', 1, 'string', 'optional', null],
        ['user_id', 'userId', 2, 'string', 'optional', null],
        ['rsvp', 'rsvp', 3, 'enum', 'optional', ['enum', Rsvp::class]],
        ['counts', 'counts', 4, 'message', 'optional', ['message', PlanCounts::class]],
        ];
    }
}
