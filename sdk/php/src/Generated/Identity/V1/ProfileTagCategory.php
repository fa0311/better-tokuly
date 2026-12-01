<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.identity.v1.ProfileTagCategory`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ProfileTagCategory
{
    public const PROFILE_TAG_CATEGORY_UNSPECIFIED = 0;
    public const PROFILE_TAG_CATEGORY_MUSIC = 1;
    public const PROFILE_TAG_CATEGORY_GAMES = 2;
    public const PROFILE_TAG_CATEGORY_FOOD = 3;
    public const PROFILE_TAG_CATEGORY_ANIME_MANGA = 4;
    public const PROFILE_TAG_CATEGORY_SPORTS = 5;
    public const PROFILE_TAG_CATEGORY_MOVIES_TV = 6;
    public const PROFILE_TAG_CATEGORY_BOOKS = 7;
    public const PROFILE_TAG_CATEGORY_FASHION = 8;
    public const PROFILE_TAG_CATEGORY_OTHER = 9;

    /** @var array<string,int> */
    public const VALUES = [
        'PROFILE_TAG_CATEGORY_UNSPECIFIED' => 0,
        'PROFILE_TAG_CATEGORY_MUSIC' => 1,
        'PROFILE_TAG_CATEGORY_GAMES' => 2,
        'PROFILE_TAG_CATEGORY_FOOD' => 3,
        'PROFILE_TAG_CATEGORY_ANIME_MANGA' => 4,
        'PROFILE_TAG_CATEGORY_SPORTS' => 5,
        'PROFILE_TAG_CATEGORY_MOVIES_TV' => 6,
        'PROFILE_TAG_CATEGORY_BOOKS' => 7,
        'PROFILE_TAG_CATEGORY_FASHION' => 8,
        'PROFILE_TAG_CATEGORY_OTHER' => 9,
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
