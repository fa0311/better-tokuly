<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.notes.v1.TextStyle`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class TextStyle
{
    public const TEXT_STYLE_UNSPECIFIED = 0;
    public const TEXT_STYLE_BOLD = 1;
    public const TEXT_STYLE_ITALIC = 2;
    public const TEXT_STYLE_STRIKE = 3;
    public const TEXT_STYLE_SMALL = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'TEXT_STYLE_UNSPECIFIED' => 0,
        'TEXT_STYLE_BOLD' => 1,
        'TEXT_STYLE_ITALIC' => 2,
        'TEXT_STYLE_STRIKE' => 3,
        'TEXT_STYLE_SMALL' => 4,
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
