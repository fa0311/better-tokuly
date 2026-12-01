<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.PlanCounts`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PlanCounts extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.PlanCounts';

    public ?int $going = null;
    public ?int $maybe = null;
    public ?int $declined = null;
    public ?int $invited = null;
    public ?int $waitlisted = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['going', 'going', 1, 'int32', 'optional', null],
        ['maybe', 'maybe', 2, 'int32', 'optional', null],
        ['declined', 'declined', 3, 'int32', 'optional', null],
        ['invited', 'invited', 4, 'int32', 'optional', null],
        ['waitlisted', 'waitlisted', 5, 'int32', 'optional', null],
        ];
    }
}
