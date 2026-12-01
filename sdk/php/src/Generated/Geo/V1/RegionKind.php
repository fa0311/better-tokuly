<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.geo.v1.RegionKind`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class RegionKind
{
    public const REGION_KIND_UNSPECIFIED = 0;
    public const REGION_KIND_WORLD = 1;
    public const REGION_KIND_COUNTRY = 2;
    public const REGION_KIND_ADMIN1 = 3;
    public const REGION_KIND_CITY = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'REGION_KIND_UNSPECIFIED' => 0,
        'REGION_KIND_WORLD' => 1,
        'REGION_KIND_COUNTRY' => 2,
        'REGION_KIND_ADMIN1' => 3,
        'REGION_KIND_CITY' => 4,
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
