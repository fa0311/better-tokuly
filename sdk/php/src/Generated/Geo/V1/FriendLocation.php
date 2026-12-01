<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LatLng;
use Tokuly\Sdk\Generated\Identity\V1\Status;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.FriendLocation`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class FriendLocation extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.FriendLocation';

    public ?string $user_id = null;
    public ?LatLng $position = null;
    public ?float $accuracy_meters = null;
    public ?float $speed_mps = null;
    public ?float $heading_degrees = null;
    public ?\DateTimeImmutable $recorded_at = null;
    public ?int $battery_percent = null;
    public ?bool $charging = null;
    /** @var string|int|null Activity name */
    public string|int|null $activity = null;
    /** @var string|int|null GhostMode name */
    public string|int|null $precision = null;
    public ?\DateTimeImmutable $stationary_since = null;
    /** @var string|int|null PlaceLabel name */
    public string|int|null $place_label = null;
    public ?string $place_name = null;
    public ?string $place_emoji = null;
    public ?string $locality = null;
    public ?string $country_code = null;
    public ?bool $online = null;
    public ?bool $sleeping = null;
    public ?\DateTimeImmutable $sleeping_since = null;
    public ?string $time_zone = null;
    public ?float $temperature_celsius = null;
    public ?string $weather_icon = null;
    public ?Status $status = null;
    public ?string $trip_id = null;
    public ?bool $sharing_paused = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user_id', 'userId', 1, 'string', 'optional', null],
        ['position', 'position', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LatLng::class]],
        ['accuracy_meters', 'accuracyMeters', 3, 'double', 'optional', null],
        ['speed_mps', 'speedMps', 4, 'double', 'optional', null],
        ['heading_degrees', 'headingDegrees', 5, 'double', 'optional', null],
        ['recorded_at', 'recordedAt', 6, 'message', 'optional', 'timestamp'],
        ['battery_percent', 'batteryPercent', 7, 'int32', 'optional', null],
        ['charging', 'charging', 8, 'bool', 'optional', null],
        ['activity', 'activity', 9, 'enum', 'optional', ['enum', Activity::class]],
        ['precision', 'precision', 10, 'enum', 'optional', ['enum', GhostMode::class]],
        ['stationary_since', 'stationarySince', 11, 'message', 'optional', 'timestamp'],
        ['place_label', 'placeLabel', 12, 'enum', 'optional', ['enum', PlaceLabel::class]],
        ['place_name', 'placeName', 13, 'string', 'optional', null],
        ['place_emoji', 'placeEmoji', 14, 'string', 'optional', null],
        ['locality', 'locality', 15, 'string', 'optional', null],
        ['country_code', 'countryCode', 16, 'string', 'optional', null],
        ['online', 'online', 17, 'bool', 'optional', null],
        ['sleeping', 'sleeping', 18, 'bool', 'optional', null],
        ['sleeping_since', 'sleepingSince', 19, 'message', 'optional', 'timestamp'],
        ['time_zone', 'timeZone', 20, 'string', 'optional', null],
        ['temperature_celsius', 'temperatureCelsius', 21, 'double', 'optional', null],
        ['weather_icon', 'weatherIcon', 22, 'string', 'optional', null],
        ['status', 'status', 23, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Identity\V1\Status::class]],
        ['trip_id', 'tripId', 24, 'string', 'optional', null],
        ['sharing_paused', 'sharingPaused', 25, 'bool', 'optional', null],
        ];
    }
}
