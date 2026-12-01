<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.ReportLocationsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ReportLocationsResponse extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.ReportLocationsResponse';

    public ?int $moving_interval_seconds = null;
    public ?int $stationary_interval_seconds = null;
    public ?int $accepted_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['moving_interval_seconds', 'movingIntervalSeconds', 1, 'int32', 'optional', null],
        ['stationary_interval_seconds', 'stationaryIntervalSeconds', 2, 'int32', 'optional', null],
        ['accepted_count', 'acceptedCount', 3, 'int32', 'optional', null],
        ];
    }
}
