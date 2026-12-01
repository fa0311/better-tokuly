<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.notes.v1.TextEffectKind`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class TextEffectKind
{
    public const TEXT_EFFECT_KIND_UNSPECIFIED = 0;
    public const TEXT_EFFECT_KIND_TADA = 1;
    public const TEXT_EFFECT_KIND_JELLY = 2;
    public const TEXT_EFFECT_KIND_JUMP = 3;
    public const TEXT_EFFECT_KIND_BOUNCE = 4;
    public const TEXT_EFFECT_KIND_SHAKE = 5;
    public const TEXT_EFFECT_KIND_SPIN = 6;
    public const TEXT_EFFECT_KIND_RAINBOW = 7;
    public const TEXT_EFFECT_KIND_SPARKLE = 8;
    public const TEXT_EFFECT_KIND_X2 = 9;

    /** @var array<string,int> */
    public const VALUES = [
        'TEXT_EFFECT_KIND_UNSPECIFIED' => 0,
        'TEXT_EFFECT_KIND_TADA' => 1,
        'TEXT_EFFECT_KIND_JELLY' => 2,
        'TEXT_EFFECT_KIND_JUMP' => 3,
        'TEXT_EFFECT_KIND_BOUNCE' => 4,
        'TEXT_EFFECT_KIND_SHAKE' => 5,
        'TEXT_EFFECT_KIND_SPIN' => 6,
        'TEXT_EFFECT_KIND_RAINBOW' => 7,
        'TEXT_EFFECT_KIND_SPARKLE' => 8,
        'TEXT_EFFECT_KIND_X2' => 9,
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
