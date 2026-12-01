<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.geo.v1.TravelMode`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class TravelMode
{
    public const TRAVEL_MODE_UNSPECIFIED = 0;
    public const TRAVEL_MODE_WALK = 1;
    public const TRAVEL_MODE_BICYCLE = 2;
    public const TRAVEL_MODE_DRIVE = 3;
    public const TRAVEL_MODE_TRANSIT = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'TRAVEL_MODE_UNSPECIFIED' => 0,
        'TRAVEL_MODE_WALK' => 1,
        'TRAVEL_MODE_BICYCLE' => 2,
        'TRAVEL_MODE_DRIVE' => 3,
        'TRAVEL_MODE_TRANSIT' => 4,
    ];

    private function __construct()
    {
    }

    public static function nameFor(int $number): ?string
    {
        $name = array_search($number, self::VALUES, true);
        return $name === false ? null : (string) $name;
    }

    public static function valueFor(string $name): ?int
    {
        return self::VALUES[$name] ?? null;
    }
}
