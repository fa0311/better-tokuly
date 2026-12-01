<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.wallet.v1.EntryKind`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class EntryKind
{
    public const ENTRY_KIND_UNSPECIFIED = 0;
    public const ENTRY_KIND_GRANT = 1;
    public const ENTRY_KIND_SPEND = 2;
    public const ENTRY_KIND_TRANSFER = 3;
    public const ENTRY_KIND_REFUND = 4;
    public const ENTRY_KIND_PAYOUT = 5;
    public const ENTRY_KIND_ADJUSTMENT = 6;

    /** @var array<string,int> */
    public const VALUES = [
        'ENTRY_KIND_UNSPECIFIED' => 0,
        'ENTRY_KIND_GRANT' => 1,
        'ENTRY_KIND_SPEND' => 2,
        'ENTRY_KIND_TRANSFER' => 3,
        'ENTRY_KIND_REFUND' => 4,
        'ENTRY_KIND_PAYOUT' => 5,
        'ENTRY_KIND_ADJUSTMENT' => 6,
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
