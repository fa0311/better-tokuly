<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.LevelProgress`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class LevelProgress extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.LevelProgress';

    public ?int $level = null;
    public string|int|null $total_xp = null;
    public string|int|null $xp_into_level = null;
    public string|int|null $xp_for_next_level = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['level', 'level', 1, 'int32', 'optional', null],
        ['total_xp', 'totalXp', 2, 'int64', 'optional', null],
        ['xp_into_level', 'xpIntoLevel', 3, 'int64', 'optional', null],
        ['xp_for_next_level', 'xpForNextLevel', 4, 'int64', 'optional', null],
        ];
    }
}
