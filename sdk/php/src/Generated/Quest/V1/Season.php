<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LocalizedText;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.Season`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Season extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.Season';

    public ?string $id = null;
    public ?LocalizedText $name = null;
    public ?string $starts_on = null;
    public ?string $ends_on = null;
    public string|int|null $xp = null;
    public ?int $rank = null;
    public ?int $group_size = null;
    public ?int $badge_rank = null;
    public ?Badge $badge = null;
    public ?bool $final = null;
    public ?bool $badge_won = null;
    public ?\DateTimeImmutable $ends_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['starts_on', 'startsOn', 3, 'string', 'optional', null],
        ['ends_on', 'endsOn', 4, 'string', 'optional', null],
        ['xp', 'xp', 5, 'int64', 'optional', null],
        ['rank', 'rank', 6, 'int32', 'optional', null],
        ['group_size', 'groupSize', 7, 'int32', 'optional', null],
        ['badge_rank', 'badgeRank', 8, 'int32', 'optional', null],
        ['badge', 'badge', 9, 'message', 'optional', ['message', Badge::class]],
        ['final', 'final', 10, 'bool', 'optional', null],
        ['badge_won', 'badgeWon', 11, 'bool', 'optional', null],
        ['ends_at', 'endsAt', 12, 'message', 'optional', 'timestamp'],
        ];
    }
}
