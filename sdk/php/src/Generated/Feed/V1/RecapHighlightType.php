<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.feed.v1.RecapHighlightType`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class RecapHighlightType
{
    public const RECAP_HIGHLIGHT_TYPE_UNSPECIFIED = 0;
    public const RECAP_HIGHLIGHT_TYPE_TOTAL_ACTIVITY = 1;
    public const RECAP_HIGHLIGHT_TYPE_TOP_KIND = 2;
    public const RECAP_HIGHLIGHT_TYPE_MOST_BUMPED_FRIEND = 3;
    public const RECAP_HIGHLIGHT_TYPE_NEW_FRIENDS = 4;
    public const RECAP_HIGHLIGHT_TYPE_PLACES = 5;
    public const RECAP_HIGHLIGHT_TYPE_REGIONS = 6;
    public const RECAP_HIGHLIGHT_TYPE_BUSIEST_DAY = 7;

    /** @var array<string,int> */
    public const VALUES = [
        'RECAP_HIGHLIGHT_TYPE_UNSPECIFIED' => 0,
        'RECAP_HIGHLIGHT_TYPE_TOTAL_ACTIVITY' => 1,
        'RECAP_HIGHLIGHT_TYPE_TOP_KIND' => 2,
        'RECAP_HIGHLIGHT_TYPE_MOST_BUMPED_FRIEND' => 3,
        'RECAP_HIGHLIGHT_TYPE_NEW_FRIENDS' => 4,
        'RECAP_HIGHLIGHT_TYPE_PLACES' => 5,
        'RECAP_HIGHLIGHT_TYPE_REGIONS' => 6,
        'RECAP_HIGHLIGHT_TYPE_BUSIEST_DAY' => 7,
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
