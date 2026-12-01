<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.LeaderboardEntry`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class LeaderboardEntry extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.LeaderboardEntry';

    public ?int $rank = null;
    public ?UserSummary $user = null;
    public ?float $percent = null;
    public string|int|null $cell_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['rank', 'rank', 1, 'int32', 'optional', null],
        ['user', 'user', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['percent', 'percent', 3, 'double', 'optional', null],
        ['cell_count', 'cellCount', 4, 'int64', 'optional', null],
        ];
    }
}
