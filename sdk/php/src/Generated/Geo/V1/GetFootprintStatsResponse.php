<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.GetFootprintStatsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetFootprintStatsResponse extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.GetFootprintStatsResponse';

    public ?RegionStat $world = null;
    /** @var list<RegionStat> */
    public array $regions = [];
    public string|int|null $total_cell_count = null;
    public ?int $country_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['world', 'world', 1, 'message', 'optional', ['message', RegionStat::class]],
        ['regions', 'regions', 2, 'message', 'repeated', ['message', RegionStat::class]],
        ['total_cell_count', 'totalCellCount', 3, 'int64', 'optional', null],
        ['country_count', 'countryCount', 4, 'int32', 'optional', null],
        ];
    }
}
