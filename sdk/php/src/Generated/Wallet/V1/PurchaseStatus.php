<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.wallet.v1.PurchaseStatus`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class PurchaseStatus
{
    public const PURCHASE_STATUS_UNSPECIFIED = 0;
    public const PURCHASE_STATUS_PENDING = 1;
    public const PURCHASE_STATUS_COMPLETED = 2;
    public const PURCHASE_STATUS_FAILED = 3;
    public const PURCHASE_STATUS_CANCELLED = 4;
    public const PURCHASE_STATUS_EXPIRED = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'PURCHASE_STATUS_UNSPECIFIED' => 0,
        'PURCHASE_STATUS_PENDING' => 1,
        'PURCHASE_STATUS_COMPLETED' => 2,
        'PURCHASE_STATUS_FAILED' => 3,
        'PURCHASE_STATUS_CANCELLED' => 4,
        'PURCHASE_STATUS_EXPIRED' => 5,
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
