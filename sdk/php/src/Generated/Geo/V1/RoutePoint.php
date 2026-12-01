<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.RoutePoint`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class RoutePoint extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.RoutePoint';

    public ?LatLng $position = null;
    public ?\DateTimeImmutable $recorded_at = null;
    public ?float $speed_mps = null;
    /** @var string|int|null Activity name */
    public string|int|null $activity = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['position', 'position', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['recorded_at', 'recordedAt', 2, 'message', 'optional', 'timestamp'],
        ['speed_mps', 'speedMps', 3, 'double', 'optional', null],
        ['activity', 'activity', 4, 'enum', 'optional', ['enum', Activity::class]],
        ];
    }
}
