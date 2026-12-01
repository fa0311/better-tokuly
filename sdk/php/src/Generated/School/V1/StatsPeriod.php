<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.school.v1.StatsPeriod`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class StatsPeriod
{
    public const STATS_PERIOD_UNSPECIFIED = 0;
    public const STATS_PERIOD_DAY = 1;
    public const STATS_PERIOD_WEEK = 2;
    public const STATS_PERIOD_MONTH = 3;

    /** @var array<string,int> */
    public const VALUES = [
        'STATS_PERIOD_UNSPECIFIED' => 0,
        'STATS_PERIOD_DAY' => 1,
        'STATS_PERIOD_WEEK' => 2,
        'STATS_PERIOD_MONTH' => 3,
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
