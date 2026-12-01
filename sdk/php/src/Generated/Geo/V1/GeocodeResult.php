<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.GeocodeResult`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GeocodeResult extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.GeocodeResult';

    public ?string $name = null;
    public ?string $locality = null;
    public ?string $region = null;
    public ?string $country = null;
    public ?string $country_code = null;
    public ?string $time_zone = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['locality', 'locality', 2, 'string', 'optional', null],
        ['region', 'region', 3, 'string', 'optional', null],
        ['country', 'country', 4, 'string', 'optional', null],
        ['country_code', 'countryCode', 5, 'string', 'optional', null],
        ['time_zone', 'timeZone', 6, 'string', 'optional', null],
        ];
    }
}
