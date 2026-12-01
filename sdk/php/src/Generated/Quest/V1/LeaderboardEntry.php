<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.LeaderboardEntry`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class LeaderboardEntry extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.LeaderboardEntry';

    public ?int $rank = null;
    public ?UserSummary $user = null;
    public string|int|null $value = null;
    public ?bool $me = null;
    public ?int $level = null;
    public ?Title $title = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['rank', 'rank', 1, 'int32', 'optional', null],
        ['user', 'user', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['value', 'value', 3, 'int64', 'optional', null],
        ['me', 'me', 4, 'bool', 'optional', null],
        ['level', 'level', 5, 'int32', 'optional', null],
        ['title', 'title', 6, 'message', 'optional', ['message', Title::class]],
        ];
    }
}
