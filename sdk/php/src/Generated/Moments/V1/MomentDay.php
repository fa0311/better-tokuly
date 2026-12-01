<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Moments\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.moments.v1.MomentDay`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class MomentDay extends Message
{
    public const FULL_NAME = 'tokuly.moments.v1.MomentDay';

    public ?string $date = null;
    public ?string $region = null;
    public ?\DateTimeImmutable $prompt_at = null;
    public ?\DateTimeImmutable $on_time_until = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['date', 'date', 1, 'string', 'optional', null],
        ['region', 'region', 2, 'string', 'optional', null],
        ['prompt_at', 'promptAt', 3, 'message', 'optional', 'timestamp'],
        ['on_time_until', 'onTimeUntil', 4, 'message', 'optional', 'timestamp'],
        ];
    }
}
