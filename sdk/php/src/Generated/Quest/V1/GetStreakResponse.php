<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.GetStreakResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetStreakResponse extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.GetStreakResponse';

    public ?Streak $streak = null;
    public ?RestoreOffer $restore = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['streak', 'streak', 1, 'message', 'optional', ['message', Streak::class]],
        ['restore', 'restore', 2, 'message', 'optional', ['message', RestoreOffer::class]],
        ];
    }
}
