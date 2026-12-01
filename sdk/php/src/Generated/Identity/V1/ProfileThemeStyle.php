<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.identity.v1.ProfileThemeStyle`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ProfileThemeStyle
{
    public const PROFILE_THEME_STYLE_UNSPECIFIED = 0;
    public const PROFILE_THEME_STYLE_POP = 1;
    public const PROFILE_THEME_STYLE_PASTEL = 2;
    public const PROFILE_THEME_STYLE_NEON = 3;
    public const PROFILE_THEME_STYLE_MONO = 4;
    public const PROFILE_THEME_STYLE_NIGHT = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'PROFILE_THEME_STYLE_UNSPECIFIED' => 0,
        'PROFILE_THEME_STYLE_POP' => 1,
        'PROFILE_THEME_STYLE_PASTEL' => 2,
        'PROFILE_THEME_STYLE_NEON' => 3,
        'PROFILE_THEME_STYLE_MONO' => 4,
        'PROFILE_THEME_STYLE_NIGHT' => 5,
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
