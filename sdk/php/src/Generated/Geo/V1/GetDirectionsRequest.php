<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.GetDirectionsRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetDirectionsRequest extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.GetDirectionsRequest';

    public ?LatLng $origin = null;
    public ?Destination $destination = null;
    /** @var string|int|null TravelMode name */
    public string|int|null $mode = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['origin', 'origin', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['destination', 'destination', 2, 'message', 'optional', ['message', Destination::class]],
        ['mode', 'mode', 3, 'enum', 'optional', ['enum', TravelMode::class]],
        ];
    }
}
