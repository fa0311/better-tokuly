<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.community.v1.CommunityCategory`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class CommunityCategory
{
    public const COMMUNITY_CATEGORY_UNSPECIFIED = 0;
    public const COMMUNITY_CATEGORY_SCHOOL = 1;
    public const COMMUNITY_CATEGORY_CLUB = 2;
    public const COMMUNITY_CATEGORY_GAME = 3;
    public const COMMUNITY_CATEGORY_OSHI = 4;
    public const COMMUNITY_CATEGORY_LOCAL = 5;
    public const COMMUNITY_CATEGORY_STUDY = 6;
    public const COMMUNITY_CATEGORY_TECH = 7;
    public const COMMUNITY_CATEGORY_OTHER = 8;

    /** @var array<string,int> */
    public const VALUES = [
        'COMMUNITY_CATEGORY_UNSPECIFIED' => 0,
        'COMMUNITY_CATEGORY_SCHOOL' => 1,
        'COMMUNITY_CATEGORY_CLUB' => 2,
        'COMMUNITY_CATEGORY_GAME' => 3,
        'COMMUNITY_CATEGORY_OSHI' => 4,
        'COMMUNITY_CATEGORY_LOCAL' => 5,
        'COMMUNITY_CATEGORY_STUDY' => 6,
        'COMMUNITY_CATEGORY_TECH' => 7,
        'COMMUNITY_CATEGORY_OTHER' => 8,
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
