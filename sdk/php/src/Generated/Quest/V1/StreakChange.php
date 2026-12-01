<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.quest.v1.StreakChange`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class StreakChange
{
    public const STREAK_CHANGE_UNSPECIFIED = 0;
    public const STREAK_CHANGE_EXTENDED = 1;
    public const STREAK_CHANGE_MILESTONE = 2;
    public const STREAK_CHANGE_EXPIRING = 3;
    public const STREAK_CHANGE_LOST = 4;
    public const STREAK_CHANGE_RESTORED = 5;
    public const STREAK_CHANGE_ENDED = 6;

    /** @var array<string,int> */
    public const VALUES = [
        'STREAK_CHANGE_UNSPECIFIED' => 0,
        'STREAK_CHANGE_EXTENDED' => 1,
        'STREAK_CHANGE_MILESTONE' => 2,
        'STREAK_CHANGE_EXPIRING' => 3,
        'STREAK_CHANGE_LOST' => 4,
        'STREAK_CHANGE_RESTORED' => 5,
        'STREAK_CHANGE_ENDED' => 6,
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
