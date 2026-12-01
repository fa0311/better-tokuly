<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.video.v1.TrafficSource`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class TrafficSource
{
    public const TRAFFIC_SOURCE_UNSPECIFIED = 0;
    public const TRAFFIC_SOURCE_DIRECT = 1;
    public const TRAFFIC_SOURCE_HOME = 2;
    public const TRAFFIC_SOURCE_SUBSCRIPTIONS = 3;
    public const TRAFFIC_SOURCE_TRENDING = 4;
    public const TRAFFIC_SOURCE_RELATED = 5;
    public const TRAFFIC_SOURCE_SEARCH = 6;
    public const TRAFFIC_SOURCE_CHANNEL = 7;
    public const TRAFFIC_SOURCE_PLAYLIST = 8;
    public const TRAFFIC_SOURCE_NOTIFICATION = 9;
    public const TRAFFIC_SOURCE_FRIENDS = 10;
    public const TRAFFIC_SOURCE_WATCH_PARTY = 11;
    public const TRAFFIC_SOURCE_EXTERNAL = 12;
    public const TRAFFIC_SOURCE_HISTORY = 13;

    /** @var array<string,int> */
    public const VALUES = [
        'TRAFFIC_SOURCE_UNSPECIFIED' => 0,
        'TRAFFIC_SOURCE_DIRECT' => 1,
        'TRAFFIC_SOURCE_HOME' => 2,
        'TRAFFIC_SOURCE_SUBSCRIPTIONS' => 3,
        'TRAFFIC_SOURCE_TRENDING' => 4,
        'TRAFFIC_SOURCE_RELATED' => 5,
        'TRAFFIC_SOURCE_SEARCH' => 6,
        'TRAFFIC_SOURCE_CHANNEL' => 7,
        'TRAFFIC_SOURCE_PLAYLIST' => 8,
        'TRAFFIC_SOURCE_NOTIFICATION' => 9,
        'TRAFFIC_SOURCE_FRIENDS' => 10,
        'TRAFFIC_SOURCE_WATCH_PARTY' => 11,
        'TRAFFIC_SOURCE_EXTERNAL' => 12,
        'TRAFFIC_SOURCE_HISTORY' => 13,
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
