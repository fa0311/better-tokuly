<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.plans.v1.CalendarEntryKind`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class CalendarEntryKind
{
    public const CALENDAR_ENTRY_KIND_UNSPECIFIED = 0;
    public const CALENDAR_ENTRY_KIND_PLAN = 1;
    public const CALENDAR_ENTRY_KIND_POLL_DEADLINE = 2;
    public const CALENDAR_ENTRY_KIND_COUNTDOWN = 3;
    public const CALENDAR_ENTRY_KIND_ANNIVERSARY = 4;
    public const CALENDAR_ENTRY_KIND_BIRTHDAY = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'CALENDAR_ENTRY_KIND_UNSPECIFIED' => 0,
        'CALENDAR_ENTRY_KIND_PLAN' => 1,
        'CALENDAR_ENTRY_KIND_POLL_DEADLINE' => 2,
        'CALENDAR_ENTRY_KIND_COUNTDOWN' => 3,
        'CALENDAR_ENTRY_KIND_ANNIVERSARY' => 4,
        'CALENDAR_ENTRY_KIND_BIRTHDAY' => 5,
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
