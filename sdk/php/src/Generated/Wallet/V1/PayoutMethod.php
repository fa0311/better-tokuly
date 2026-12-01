<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.wallet.v1.PayoutMethod`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class PayoutMethod
{
    public const PAYOUT_METHOD_UNSPECIFIED = 0;
    public const PAYOUT_METHOD_BANK_TRANSFER = 1;
    public const PAYOUT_METHOD_PAYPAL = 2;
    public const PAYOUT_METHOD_GIFT_CARD = 3;
    public const PAYOUT_METHOD_OTHER = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'PAYOUT_METHOD_UNSPECIFIED' => 0,
        'PAYOUT_METHOD_BANK_TRANSFER' => 1,
        'PAYOUT_METHOD_PAYPAL' => 2,
        'PAYOUT_METHOD_GIFT_CARD' => 3,
        'PAYOUT_METHOD_OTHER' => 4,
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
