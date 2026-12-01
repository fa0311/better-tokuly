<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.Region`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Region extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.Region';

    public ?string $id = null;
    /** @var string|int|null RegionKind name */
    public string|int|null $kind = null;
    public ?string $name = null;
    public ?string $local_name = null;
    public ?string $country_code = null;
    public ?float $area_km2 = null;
    public ?LatLng $center = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['kind', 'kind', 2, 'enum', 'optional', ['enum', RegionKind::class]],
        ['name', 'name', 3, 'string', 'optional', null],
        ['local_name', 'localName', 4, 'string', 'optional', null],
        ['country_code', 'countryCode', 5, 'string', 'optional', null],
        ['area_km2', 'areaKm2', 6, 'double', 'optional', null],
        ['center', 'center', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ];
    }
}
