<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.LevelCurve`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class LevelCurve extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.LevelCurve';

    public ?int $first_level_xp = null;
    public ?int $step_xp = null;
    /** @var list<string|int> */
    public array $thresholds = [];
    public ?int $level_up_coins = null;
    public ?int $milestone_level_coins = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['first_level_xp', 'firstLevelXp', 1, 'int32', 'optional', null],
        ['step_xp', 'stepXp', 2, 'int32', 'optional', null],
        ['thresholds', 'thresholds', 3, 'int64', 'repeated', null],
        ['level_up_coins', 'levelUpCoins', 4, 'int32', 'optional', null],
        ['milestone_level_coins', 'milestoneLevelCoins', 5, 'int32', 'optional', null],
        ];
    }
}
