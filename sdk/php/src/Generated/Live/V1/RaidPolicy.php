<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.live.v1.RaidPolicy`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class RaidPolicy
{
    public const RAID_POLICY_UNSPECIFIED = 0;
    public const RAID_POLICY_EVERYONE = 1;
    public const RAID_POLICY_FRIENDS = 2;
    public const RAID_POLICY_NOBODY = 3;

    /** @var array<string,int> */
    public const VALUES = [
        'RAID_POLICY_UNSPECIFIED' => 0,
        'RAID_POLICY_EVERYONE' => 1,
        'RAID_POLICY_FRIENDS' => 2,
        'RAID_POLICY_NOBODY' => 3,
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
