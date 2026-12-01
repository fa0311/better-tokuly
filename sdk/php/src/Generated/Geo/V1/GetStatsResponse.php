<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.GetStatsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetStatsResponse extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.GetStatsResponse';

    public ?float $distance_meters = null;
    public ?int $visit_count = null;
    public ?int $place_count = null;
    public ?int $country_count = null;
    public ?int $region_count = null;
    public string|int|null $cell_count = null;
    public ?int $bump_count = null;
    public ?int $nights_away = null;
    public ?float $max_speed_mps = null;
    /** @var list<ActivityDistance> */
    public array $by_activity = [];
    /** @var list<string> */
    public array $country_codes = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['distance_meters', 'distanceMeters', 1, 'double', 'optional', null],
        ['visit_count', 'visitCount', 2, 'int32', 'optional', null],
        ['place_count', 'placeCount', 3, 'int32', 'optional', null],
        ['country_count', 'countryCount', 4, 'int32', 'optional', null],
        ['region_count', 'regionCount', 5, 'int32', 'optional', null],
        ['cell_count', 'cellCount', 6, 'int64', 'optional', null],
        ['bump_count', 'bumpCount', 7, 'int32', 'optional', null],
        ['nights_away', 'nightsAway', 8, 'int32', 'optional', null],
        ['max_speed_mps', 'maxSpeedMps', 9, 'double', 'optional', null],
        ['by_activity', 'byActivity', 10, 'message', 'repeated', ['message', ActivityDistance::class]],
        ['country_codes', 'countryCodes', 11, 'string', 'repeated', null],
        ];
    }
}
