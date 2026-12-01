<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.emoji.v1.EmojiState`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class EmojiState
{
    public const EMOJI_STATE_UNSPECIFIED = 0;
    public const EMOJI_STATE_PENDING = 1;
    public const EMOJI_STATE_APPROVED = 2;
    public const EMOJI_STATE_REJECTED = 3;
    public const EMOJI_STATE_DISABLED = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'EMOJI_STATE_UNSPECIFIED' => 0,
        'EMOJI_STATE_PENDING' => 1,
        'EMOJI_STATE_APPROVED' => 2,
        'EMOJI_STATE_REJECTED' => 3,
        'EMOJI_STATE_DISABLED' => 4,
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
