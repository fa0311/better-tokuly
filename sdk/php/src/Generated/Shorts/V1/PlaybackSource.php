<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.shorts.v1.PlaybackSource`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class PlaybackSource
{
    public const PLAYBACK_SOURCE_UNSPECIFIED = 0;
    public const PLAYBACK_SOURCE_FOR_YOU = 1;
    public const PLAYBACK_SOURCE_FOLLOWING = 2;
    public const PLAYBACK_SOURCE_FRIENDS = 3;
    public const PLAYBACK_SOURCE_PROFILE = 4;
    public const PLAYBACK_SOURCE_HASHTAG = 5;
    public const PLAYBACK_SOURCE_SHARE_LINK = 6;
    public const PLAYBACK_SOURCE_SOUND = 7;
    public const PLAYBACK_SOURCE_SEARCH = 8;
    public const PLAYBACK_SOURCE_NOTIFICATION = 9;
    public const PLAYBACK_SOURCE_OTHER = 10;

    /** @var array<string,int> */
    public const VALUES = [
        'PLAYBACK_SOURCE_UNSPECIFIED' => 0,
        'PLAYBACK_SOURCE_FOR_YOU' => 1,
        'PLAYBACK_SOURCE_FOLLOWING' => 2,
        'PLAYBACK_SOURCE_FRIENDS' => 3,
        'PLAYBACK_SOURCE_PROFILE' => 4,
        'PLAYBACK_SOURCE_HASHTAG' => 5,
        'PLAYBACK_SOURCE_SHARE_LINK' => 6,
        'PLAYBACK_SOURCE_SOUND' => 7,
        'PLAYBACK_SOURCE_SEARCH' => 8,
        'PLAYBACK_SOURCE_NOTIFICATION' => 9,
        'PLAYBACK_SOURCE_OTHER' => 10,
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
