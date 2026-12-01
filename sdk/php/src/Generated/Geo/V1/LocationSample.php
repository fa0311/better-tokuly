<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.LocationSample`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class LocationSample extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.LocationSample';

    public ?LatLng $position = null;
    public ?float $accuracy_meters = null;
    public ?float $altitude_meters = null;
    public ?float $speed_mps = null;
    public ?float $heading_degrees = null;
    public ?\DateTimeImmutable $recorded_at = null;
    public ?int $battery_percent = null;
    public ?bool $charging = null;
    /** @var string|int|null Activity name */
    public string|int|null $activity = null;
    public ?bool $mocked = null;
    public ?bool $foreground = null;
    public string|int|null $sequence = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['position', 'position', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['accuracy_meters', 'accuracyMeters', 2, 'double', 'optional', null],
        ['altitude_meters', 'altitudeMeters', 3, 'double', 'optional', null],
        ['speed_mps', 'speedMps', 4, 'double', 'optional', null],
        ['heading_degrees', 'headingDegrees', 5, 'double', 'optional', null],
        ['recorded_at', 'recordedAt', 6, 'message', 'optional', 'timestamp'],
        ['battery_percent', 'batteryPercent', 7, 'int32', 'optional', null],
        ['charging', 'charging', 8, 'bool', 'optional', null],
        ['activity', 'activity', 9, 'enum', 'optional', ['enum', Activity::class]],
        ['mocked', 'mocked', 10, 'bool', 'optional', null],
        ['foreground', 'foreground', 11, 'bool', 'optional', null],
        ['sequence', 'sequence', 12, 'uint64', 'optional', null],
        ];
    }
}
