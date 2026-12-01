<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.identity.v1.BloodType`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class BloodType
{
    public const BLOOD_TYPE_UNSPECIFIED = 0;
    public const BLOOD_TYPE_A = 1;
    public const BLOOD_TYPE_B = 2;
    public const BLOOD_TYPE_O = 3;
    public const BLOOD_TYPE_AB = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'BLOOD_TYPE_UNSPECIFIED' => 0,
        'BLOOD_TYPE_A' => 1,
        'BLOOD_TYPE_B' => 2,
        'BLOOD_TYPE_O' => 3,
        'BLOOD_TYPE_AB' => 4,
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
