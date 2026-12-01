<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.geo.v1.Activity`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class Activity
{
    public const ACTIVITY_UNSPECIFIED = 0;
    public const ACTIVITY_STILL = 1;
    public const ACTIVITY_WALKING = 2;
    public const ACTIVITY_RUNNING = 3;
    public const ACTIVITY_CYCLING = 4;
    public const ACTIVITY_DRIVING = 5;
    public const ACTIVITY_TRAIN = 6;
    public const ACTIVITY_FLYING = 7;
    public const ACTIVITY_BOAT = 8;

    /** @var array<string,int> */
    public const VALUES = [
        'ACTIVITY_UNSPECIFIED' => 0,
        'ACTIVITY_STILL' => 1,
        'ACTIVITY_WALKING' => 2,
        'ACTIVITY_RUNNING' => 3,
        'ACTIVITY_CYCLING' => 4,
        'ACTIVITY_DRIVING' => 5,
        'ACTIVITY_TRAIN' => 6,
        'ACTIVITY_FLYING' => 7,
        'ACTIVITY_BOAT' => 8,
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
