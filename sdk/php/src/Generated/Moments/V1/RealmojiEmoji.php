<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Moments\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.moments.v1.RealmojiEmoji`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class RealmojiEmoji
{
    public const REALMOJI_EMOJI_UNSPECIFIED = 0;
    public const REALMOJI_EMOJI_THUMBS_UP = 1;
    public const REALMOJI_EMOJI_SMILE = 2;
    public const REALMOJI_EMOJI_SURPRISED = 3;
    public const REALMOJI_EMOJI_HEART_EYES = 4;
    public const REALMOJI_EMOJI_LAUGHING = 5;
    public const REALMOJI_EMOJI_INSTANT = 6;

    /** @var array<string,int> */
    public const VALUES = [
        'REALMOJI_EMOJI_UNSPECIFIED' => 0,
        'REALMOJI_EMOJI_THUMBS_UP' => 1,
        'REALMOJI_EMOJI_SMILE' => 2,
        'REALMOJI_EMOJI_SURPRISED' => 3,
        'REALMOJI_EMOJI_HEART_EYES' => 4,
        'REALMOJI_EMOJI_LAUGHING' => 5,
        'REALMOJI_EMOJI_INSTANT' => 6,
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
