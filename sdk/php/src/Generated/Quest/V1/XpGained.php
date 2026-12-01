<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.XpGained`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class XpGained extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.XpGained';

    public ?int $xp = null;
    /** @var list<XpDaySource> */
    public array $sources = [];
    public ?LevelProgress $level = null;
    public ?int $xp_today = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['xp', 'xp', 1, 'int32', 'optional', null],
        ['sources', 'sources', 2, 'message', 'repeated', ['message', XpDaySource::class]],
        ['level', 'level', 3, 'message', 'optional', ['message', LevelProgress::class]],
        ['xp_today', 'xpToday', 4, 'int32', 'optional', null],
        ];
    }
}
