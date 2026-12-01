<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.shorts.v1.FeedReason`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class FeedReason
{
    public const FEED_REASON_UNSPECIFIED = 0;
    public const FEED_REASON_FRIEND = 1;
    public const FEED_REASON_FOLLOWING = 2;
    public const FEED_REASON_HASHTAG = 3;
    public const FEED_REASON_TRENDING = 4;
    public const FEED_REASON_NEW = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'FEED_REASON_UNSPECIFIED' => 0,
        'FEED_REASON_FRIEND' => 1,
        'FEED_REASON_FOLLOWING' => 2,
        'FEED_REASON_HASHTAG' => 3,
        'FEED_REASON_TRENDING' => 4,
        'FEED_REASON_NEW' => 5,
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
