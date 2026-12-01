<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.video.v1.ChannelSectionKind`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ChannelSectionKind
{
    public const CHANNEL_SECTION_KIND_UNSPECIFIED = 0;
    public const CHANNEL_SECTION_KIND_TRAILER = 1;
    public const CHANNEL_SECTION_KIND_LATEST = 2;
    public const CHANNEL_SECTION_KIND_POPULAR = 3;
    public const CHANNEL_SECTION_KIND_LIVE_ARCHIVES = 4;
    public const CHANNEL_SECTION_KIND_PLAYLISTS = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'CHANNEL_SECTION_KIND_UNSPECIFIED' => 0,
        'CHANNEL_SECTION_KIND_TRAILER' => 1,
        'CHANNEL_SECTION_KIND_LATEST' => 2,
        'CHANNEL_SECTION_KIND_POPULAR' => 3,
        'CHANNEL_SECTION_KIND_LIVE_ARCHIVES' => 4,
        'CHANNEL_SECTION_KIND_PLAYLISTS' => 5,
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
