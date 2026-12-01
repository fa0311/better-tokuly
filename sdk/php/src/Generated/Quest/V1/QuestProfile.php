<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.QuestProfile`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class QuestProfile extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.QuestProfile';

    public ?UserSummary $user = null;
    public ?int $level = null;
    public ?Title $title = null;
    /** @var list<Badge> */
    public array $showcase = [];
    public ?int $badge_count = null;
    public ?Streak $streak = null;
    public ?bool $hidden = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['level', 'level', 2, 'int32', 'optional', null],
        ['title', 'title', 3, 'message', 'optional', ['message', Title::class]],
        ['showcase', 'showcase', 4, 'message', 'repeated', ['message', Badge::class]],
        ['badge_count', 'badgeCount', 5, 'int32', 'optional', null],
        ['streak', 'streak', 6, 'message', 'optional', ['message', Streak::class]],
        ['hidden', 'hidden', 7, 'bool', 'optional', null],
        ];
    }
}
