<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.dev.v1.TokenExpiry`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class TokenExpiry
{
    public const TOKEN_EXPIRY_UNSPECIFIED = 0;
    public const TOKEN_EXPIRY_7_DAYS = 1;
    public const TOKEN_EXPIRY_30_DAYS = 2;
    public const TOKEN_EXPIRY_90_DAYS = 3;
    public const TOKEN_EXPIRY_1_YEAR = 4;
    public const TOKEN_EXPIRY_NEVER = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'TOKEN_EXPIRY_UNSPECIFIED' => 0,
        'TOKEN_EXPIRY_7_DAYS' => 1,
        'TOKEN_EXPIRY_30_DAYS' => 2,
        'TOKEN_EXPIRY_90_DAYS' => 3,
        'TOKEN_EXPIRY_1_YEAR' => 4,
        'TOKEN_EXPIRY_NEVER' => 5,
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
