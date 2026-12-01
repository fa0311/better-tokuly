<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.GetDirectionsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetDirectionsResponse extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.GetDirectionsResponse';

    public ?float $distance_meters = null;
    public ?int $duration_seconds = null;
    public ?string $polyline = null;
    public ?string $provider = null;
    /** @var list<DirectionStep> */
    public array $steps = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['distance_meters', 'distanceMeters', 1, 'double', 'optional', null],
        ['duration_seconds', 'durationSeconds', 2, 'int32', 'optional', null],
        ['polyline', 'polyline', 3, 'string', 'optional', null],
        ['provider', 'provider', 4, 'string', 'optional', null],
        ['steps', 'steps', 5, 'message', 'repeated', ['message', DirectionStep::class]],
        ];
    }
}
