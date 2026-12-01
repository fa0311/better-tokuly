<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.DirectionStep`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class DirectionStep extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.DirectionStep';

    public ?string $instruction = null;
    public ?float $distance_meters = null;
    public ?int $duration_seconds = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['instruction', 'instruction', 1, 'string', 'optional', null],
        ['distance_meters', 'distanceMeters', 2, 'double', 'optional', null],
        ['duration_seconds', 'durationSeconds', 3, 'int32', 'optional', null],
        ];
    }
}
