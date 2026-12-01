<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.quest.v1.BadgeRarity`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class BadgeRarity
{
    public const BADGE_RARITY_UNSPECIFIED = 0;
    public const BADGE_RARITY_COMMON = 1;
    public const BADGE_RARITY_UNCOMMON = 2;
    public const BADGE_RARITY_RARE = 3;
    public const BADGE_RARITY_EPIC = 4;
    public const BADGE_RARITY_LEGENDARY = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'BADGE_RARITY_UNSPECIFIED' => 0,
        'BADGE_RARITY_COMMON' => 1,
        'BADGE_RARITY_UNCOMMON' => 2,
        'BADGE_RARITY_RARE' => 3,
        'BADGE_RARITY_EPIC' => 4,
        'BADGE_RARITY_LEGENDARY' => 5,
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
