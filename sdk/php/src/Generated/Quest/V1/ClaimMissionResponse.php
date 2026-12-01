<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.ClaimMissionResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ClaimMissionResponse extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.ClaimMissionResponse';

    public ?Mission $mission = null;
    public ?Reward $reward = null;
    public ?Reward $bonus = null;
    public ?bool $granted = null;
    public ?Progress $progress = null;
    public ?DailyBonus $daily_bonus = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['mission', 'mission', 1, 'message', 'optional', ['message', Mission::class]],
        ['reward', 'reward', 2, 'message', 'optional', ['message', Reward::class]],
        ['bonus', 'bonus', 3, 'message', 'optional', ['message', Reward::class]],
        ['granted', 'granted', 4, 'bool', 'optional', null],
        ['progress', 'progress', 5, 'message', 'optional', ['message', Progress::class]],
        ['daily_bonus', 'dailyBonus', 6, 'message', 'optional', ['message', DailyBonus::class]],
        ];
    }
}
