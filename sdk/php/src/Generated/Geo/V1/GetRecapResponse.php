<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\BoundingBox;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.GetRecapResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetRecapResponse extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.GetRecapResponse';

    public ?\DateTimeImmutable $since = null;
    /** @var list<string> */
    public array $new_cells = [];
    public string|int|null $new_cell_count = null;
    /** @var list<RegionStat> */
    public array $regions = [];
    /** @var list<Region> */
    public array $new_regions = [];
    public ?float $distance_meters = null;
    public ?BoundingBox $bounds = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['since', 'since', 1, 'message', 'optional', 'timestamp'],
        ['new_cells', 'newCells', 2, 'string', 'repeated', null],
        ['new_cell_count', 'newCellCount', 3, 'int64', 'optional', null],
        ['regions', 'regions', 4, 'message', 'repeated', ['message', RegionStat::class]],
        ['new_regions', 'newRegions', 5, 'message', 'repeated', ['message', Region::class]],
        ['distance_meters', 'distanceMeters', 6, 'double', 'optional', null],
        ['bounds', 'bounds', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\BoundingBox::class]],
        ];
    }
}
