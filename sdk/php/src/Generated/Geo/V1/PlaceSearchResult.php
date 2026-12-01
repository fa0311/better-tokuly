<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.PlaceSearchResult`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PlaceSearchResult extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.PlaceSearchResult';

    public ?Place $place = null;
    public ?string $name = null;
    public ?string $address = null;
    public ?LatLng $position = null;
    public ?float $distance_meters = null;
    /** @var list<UserSummary> */
    public array $friends_visited = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['place', 'place', 1, 'message', 'optional', ['message', Place::class]],
        ['name', 'name', 2, 'string', 'optional', null],
        ['address', 'address', 3, 'string', 'optional', null],
        ['position', 'position', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['distance_meters', 'distanceMeters', 5, 'double', 'optional', null],
        ['friends_visited', 'friendsVisited', 6, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ];
    }
}
