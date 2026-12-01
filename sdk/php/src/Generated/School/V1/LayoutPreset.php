<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.school.v1.LayoutPreset`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class LayoutPreset
{
    public const LAYOUT_PRESET_UNSPECIFIED = 0;
    public const LAYOUT_PRESET_CUSTOM = 1;
    public const LAYOUT_PRESET_HIGH_SCHOOL_6 = 2;
    public const LAYOUT_PRESET_HIGH_SCHOOL_7 = 3;
    public const LAYOUT_PRESET_HIGH_SCHOOL_7_SHORT = 4;
    public const LAYOUT_PRESET_UNIVERSITY_90 = 5;
    public const LAYOUT_PRESET_UNIVERSITY_100 = 6;
    public const LAYOUT_PRESET_UNIVERSITY_105 = 7;

    /** @var array<string,int> */
    public const VALUES = [
        'LAYOUT_PRESET_UNSPECIFIED' => 0,
        'LAYOUT_PRESET_CUSTOM' => 1,
        'LAYOUT_PRESET_HIGH_SCHOOL_6' => 2,
        'LAYOUT_PRESET_HIGH_SCHOOL_7' => 3,
        'LAYOUT_PRESET_HIGH_SCHOOL_7_SHORT' => 4,
        'LAYOUT_PRESET_UNIVERSITY_90' => 5,
        'LAYOUT_PRESET_UNIVERSITY_100' => 6,
        'LAYOUT_PRESET_UNIVERSITY_105' => 7,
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
