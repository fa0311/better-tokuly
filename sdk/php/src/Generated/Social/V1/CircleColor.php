<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.social.v1.CircleColor`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class CircleColor
{
    public const CIRCLE_COLOR_UNSPECIFIED = 0;
    public const CIRCLE_COLOR_BRAND = 1;
    public const CIRCLE_COLOR_LIME = 2;
    public const CIRCLE_COLOR_SUN = 3;
    public const CIRCLE_COLOR_SKY = 4;
    public const CIRCLE_COLOR_PINK = 5;
    public const CIRCLE_COLOR_MINT = 6;
    public const CIRCLE_COLOR_CORAL = 7;

    /** @var array<string,int> */
    public const VALUES = [
        'CIRCLE_COLOR_UNSPECIFIED' => 0,
        'CIRCLE_COLOR_BRAND' => 1,
        'CIRCLE_COLOR_LIME' => 2,
        'CIRCLE_COLOR_SUN' => 3,
        'CIRCLE_COLOR_SKY' => 4,
        'CIRCLE_COLOR_PINK' => 5,
        'CIRCLE_COLOR_MINT' => 6,
        'CIRCLE_COLOR_CORAL' => 7,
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
