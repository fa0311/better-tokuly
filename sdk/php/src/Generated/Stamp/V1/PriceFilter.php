<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.stamp.v1.PriceFilter`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class PriceFilter
{
    public const PRICE_FILTER_UNSPECIFIED = 0;
    public const PRICE_FILTER_FREE = 1;
    public const PRICE_FILTER_PAID = 2;

    /** @var array<string,int> */
    public const VALUES = [
        'PRICE_FILTER_UNSPECIFIED' => 0,
        'PRICE_FILTER_FREE' => 1,
        'PRICE_FILTER_PAID' => 2,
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
