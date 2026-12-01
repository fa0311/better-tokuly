<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.notes.v1.AntennaSource`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class AntennaSource
{
    public const ANTENNA_SOURCE_UNSPECIFIED = 0;
    public const ANTENNA_SOURCE_EVERYONE = 1;
    public const ANTENNA_SOURCE_FOLLOWING = 2;
    public const ANTENNA_SOURCE_LIST = 3;
    public const ANTENNA_SOURCE_USERS = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'ANTENNA_SOURCE_UNSPECIFIED' => 0,
        'ANTENNA_SOURCE_EVERYONE' => 1,
        'ANTENNA_SOURCE_FOLLOWING' => 2,
        'ANTENNA_SOURCE_LIST' => 3,
        'ANTENNA_SOURCE_USERS' => 4,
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
