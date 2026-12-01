<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.CreatePlanRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreatePlanRequest extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.CreatePlanRequest';

    public ?string $title = null;
    public ?string $emoji = null;
    public ?string $description = null;
    public ?PlanTime $time = null;
    public ?PlanPlace $place = null;
    /** @var list<string> */
    public array $invitee_ids = [];
    public ?bool $guests_can_invite = null;
    public ?int $capacity = null;
    public ?bool $remind_day_before = null;
    public ?int $remind_minutes_before = null;
    public ?string $currency = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['title', 'title', 1, 'string', 'optional', null],
        ['emoji', 'emoji', 2, 'string', 'optional', null],
        ['description', 'description', 3, 'string', 'optional', null],
        ['time', 'time', 4, 'message', 'optional', ['message', PlanTime::class]],
        ['place', 'place', 5, 'message', 'optional', ['message', PlanPlace::class]],
        ['invitee_ids', 'inviteeIds', 6, 'string', 'repeated', null],
        ['guests_can_invite', 'guestsCanInvite', 7, 'bool', 'optional', null],
        ['capacity', 'capacity', 8, 'int32', 'optional', null],
        ['remind_day_before', 'remindDayBefore', 9, 'bool', 'optional', null],
        ['remind_minutes_before', 'remindMinutesBefore', 10, 'int32', 'optional', null],
        ['currency', 'currency', 11, 'string', 'optional', null],
        ];
    }
}
