<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.stamp.v1.SaveOutcome`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class SaveOutcome
{
    public const SAVE_OUTCOME_UNSPECIFIED = 0;
    public const SAVE_OUTCOME_PACK_INSTALLED = 1;
    public const SAVE_OUTCOME_SAVED_AS_PERSONAL = 2;
    public const SAVE_OUTCOME_ALREADY_IN_LIBRARY = 3;
    public const SAVE_OUTCOME_PURCHASE_REQUIRED = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'SAVE_OUTCOME_UNSPECIFIED' => 0,
        'SAVE_OUTCOME_PACK_INSTALLED' => 1,
        'SAVE_OUTCOME_SAVED_AS_PERSONAL' => 2,
        'SAVE_OUTCOME_ALREADY_IN_LIBRARY' => 3,
        'SAVE_OUTCOME_PURCHASE_REQUIRED' => 4,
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
