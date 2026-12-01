<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.quest.v1.MissionState`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class MissionState
{
    public const MISSION_STATE_UNSPECIFIED = 0;
    public const MISSION_STATE_ACTIVE = 1;
    public const MISSION_STATE_COMPLETED = 2;
    public const MISSION_STATE_CLAIMED = 3;
    public const MISSION_STATE_EXPIRED = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'MISSION_STATE_UNSPECIFIED' => 0,
        'MISSION_STATE_ACTIVE' => 1,
        'MISSION_STATE_COMPLETED' => 2,
        'MISSION_STATE_CLAIMED' => 3,
        'MISSION_STATE_EXPIRED' => 4,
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
