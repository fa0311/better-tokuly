<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.QuestEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class QuestEvent extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.QuestEvent';

    public ?XpGained $xp_gained = null;
    public ?LevelUp $level_up = null;
    public ?Badge $badge_unlocked = null;
    public ?Mission $mission_completed = null;
    public ?StreakChanged $streak_changed = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['xp_gained', 'xpGained', 1, 'message', 'optional', ['message', XpGained::class]],
        ['level_up', 'levelUp', 2, 'message', 'optional', ['message', LevelUp::class]],
        ['badge_unlocked', 'badgeUnlocked', 3, 'message', 'optional', ['message', Badge::class]],
        ['mission_completed', 'missionCompleted', 4, 'message', 'optional', ['message', Mission::class]],
        ['streak_changed', 'streakChanged', 5, 'message', 'optional', ['message', StreakChanged::class]],
        ];
    }
}
