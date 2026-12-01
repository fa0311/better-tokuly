<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.DailyBonus`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class DailyBonus extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.DailyBonus';

    public ?Reward $reward = null;
    public ?int $claimed = null;
    public ?int $required = null;
    public ?bool $granted = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['reward', 'reward', 1, 'message', 'optional', ['message', Reward::class]],
        ['claimed', 'claimed', 2, 'int32', 'optional', null],
        ['required', 'required', 3, 'int32', 'optional', null],
        ['granted', 'granted', 4, 'bool', 'optional', null],
        ];
    }
}
