<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.RegionStat`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class RegionStat extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.RegionStat';

    public ?Region $region = null;
    public ?float $percent = null;
    public string|int|null $cell_count = null;
    public ?float $explored_km2 = null;
    public ?int $friend_rank = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['region', 'region', 1, 'message', 'optional', ['message', Region::class]],
        ['percent', 'percent', 2, 'double', 'optional', null],
        ['cell_count', 'cellCount', 3, 'int64', 'optional', null],
        ['explored_km2', 'exploredKm2', 4, 'double', 'optional', null],
        ['friend_rank', 'friendRank', 5, 'int32', 'optional', null],
        ];
    }
}
