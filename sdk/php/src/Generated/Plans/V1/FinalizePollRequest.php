<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.FinalizePollRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class FinalizePollRequest extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.FinalizePollRequest';

    public ?string $poll_id = null;
    public ?string $slot_id = null;
    public ?string $emoji = null;
    public ?PlanPlace $place = null;
    public ?string $description = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['poll_id', 'pollId', 1, 'string', 'optional', null],
        ['slot_id', 'slotId', 2, 'string', 'optional', null],
        ['emoji', 'emoji', 3, 'string', 'optional', null],
        ['place', 'place', 4, 'message', 'optional', ['message', PlanPlace::class]],
        ['description', 'description', 5, 'string', 'optional', null],
        ];
    }
}
