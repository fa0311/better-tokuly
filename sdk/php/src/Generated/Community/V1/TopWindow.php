<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.community.v1.TopWindow`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class TopWindow
{
    public const TOP_WINDOW_UNSPECIFIED = 0;
    public const TOP_WINDOW_DAY = 1;
    public const TOP_WINDOW_WEEK = 2;
    public const TOP_WINDOW_MONTH = 3;
    public const TOP_WINDOW_YEAR = 4;
    public const TOP_WINDOW_ALL = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'TOP_WINDOW_UNSPECIFIED' => 0,
        'TOP_WINDOW_DAY' => 1,
        'TOP_WINDOW_WEEK' => 2,
        'TOP_WINDOW_MONTH' => 3,
        'TOP_WINDOW_YEAR' => 4,
        'TOP_WINDOW_ALL' => 5,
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
