<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.identity.v1.Zodiac`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class Zodiac
{
    public const ZODIAC_UNSPECIFIED = 0;
    public const ZODIAC_ARIES = 1;
    public const ZODIAC_TAURUS = 2;
    public const ZODIAC_GEMINI = 3;
    public const ZODIAC_CANCER = 4;
    public const ZODIAC_LEO = 5;
    public const ZODIAC_VIRGO = 6;
    public const ZODIAC_LIBRA = 7;
    public const ZODIAC_SCORPIO = 8;
    public const ZODIAC_SAGITTARIUS = 9;
    public const ZODIAC_CAPRICORN = 10;
    public const ZODIAC_AQUARIUS = 11;
    public const ZODIAC_PISCES = 12;

    /** @var array<string,int> */
    public const VALUES = [
        'ZODIAC_UNSPECIFIED' => 0,
        'ZODIAC_ARIES' => 1,
        'ZODIAC_TAURUS' => 2,
        'ZODIAC_GEMINI' => 3,
        'ZODIAC_CANCER' => 4,
        'ZODIAC_LEO' => 5,
        'ZODIAC_VIRGO' => 6,
        'ZODIAC_LIBRA' => 7,
        'ZODIAC_SCORPIO' => 8,
        'ZODIAC_SAGITTARIUS' => 9,
        'ZODIAC_CAPRICORN' => 10,
        'ZODIAC_AQUARIUS' => 11,
        'ZODIAC_PISCES' => 12,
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
