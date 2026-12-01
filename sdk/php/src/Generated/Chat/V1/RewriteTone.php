<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.chat.v1.RewriteTone`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class RewriteTone
{
    public const REWRITE_TONE_UNSPECIFIED = 0;
    public const REWRITE_TONE_CASUAL = 1;
    public const REWRITE_TONE_POLITE = 2;
    public const REWRITE_TONE_CUTE = 3;
    public const REWRITE_TONE_FUNNY = 4;
    public const REWRITE_TONE_COOL = 5;
    public const REWRITE_TONE_EXCITED = 6;
    public const REWRITE_TONE_SHORTER = 7;
    public const REWRITE_TONE_KANSAI = 8;

    /** @var array<string,int> */
    public const VALUES = [
        'REWRITE_TONE_UNSPECIFIED' => 0,
        'REWRITE_TONE_CASUAL' => 1,
        'REWRITE_TONE_POLITE' => 2,
        'REWRITE_TONE_CUTE' => 3,
        'REWRITE_TONE_FUNNY' => 4,
        'REWRITE_TONE_COOL' => 5,
        'REWRITE_TONE_EXCITED' => 6,
        'REWRITE_TONE_SHORTER' => 7,
        'REWRITE_TONE_KANSAI' => 8,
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
