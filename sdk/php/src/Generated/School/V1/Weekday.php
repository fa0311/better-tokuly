<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.school.v1.Weekday`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class Weekday
{
    public const WEEKDAY_UNSPECIFIED = 0;
    public const WEEKDAY_MONDAY = 1;
    public const WEEKDAY_TUESDAY = 2;
    public const WEEKDAY_WEDNESDAY = 3;
    public const WEEKDAY_THURSDAY = 4;
    public const WEEKDAY_FRIDAY = 5;
    public const WEEKDAY_SATURDAY = 6;
    public const WEEKDAY_SUNDAY = 7;

    /** @var array<string,int> */
    public const VALUES = [
        'WEEKDAY_UNSPECIFIED' => 0,
        'WEEKDAY_MONDAY' => 1,
        'WEEKDAY_TUESDAY' => 2,
        'WEEKDAY_WEDNESDAY' => 3,
        'WEEKDAY_THURSDAY' => 4,
        'WEEKDAY_FRIDAY' => 5,
        'WEEKDAY_SATURDAY' => 6,
        'WEEKDAY_SUNDAY' => 7,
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
