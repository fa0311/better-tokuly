<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.Birthday`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Birthday extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.Birthday';

    public ?UserSummary $user = null;
    public ?int $month = null;
    public ?int $day = null;
    public ?string $next_date = null;
    public ?int $days_left = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['month', 'month', 2, 'int32', 'optional', null],
        ['day', 'day', 3, 'int32', 'optional', null],
        ['next_date', 'nextDate', 4, 'string', 'optional', null],
        ['days_left', 'daysLeft', 5, 'int32', 'optional', null],
        ];
    }
}
