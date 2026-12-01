<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.video.v1.PlaybackBlock`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class PlaybackBlock
{
    public const PLAYBACK_BLOCK_UNSPECIFIED = 0;
    public const PLAYBACK_BLOCK_SIGN_IN_REQUIRED = 1;
    public const PLAYBACK_BLOCK_AGE_RESTRICTED = 2;
    public const PLAYBACK_BLOCK_NOT_READY = 3;

    /** @var array<string,int> */
    public const VALUES = [
        'PLAYBACK_BLOCK_UNSPECIFIED' => 0,
        'PLAYBACK_BLOCK_SIGN_IN_REQUIRED' => 1,
        'PLAYBACK_BLOCK_AGE_RESTRICTED' => 2,
        'PLAYBACK_BLOCK_NOT_READY' => 3,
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
