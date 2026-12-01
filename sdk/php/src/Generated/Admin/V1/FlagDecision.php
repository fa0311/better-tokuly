<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.admin.v1.FlagDecision`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class FlagDecision
{
    public const FLAG_DECISION_UNSPECIFIED = 0;
    public const FLAG_DECISION_ALLOW_LISTED = 1;
    public const FLAG_DECISION_DISABLED = 2;
    public const FLAG_DECISION_EVERYONE = 3;
    public const FLAG_DECISION_IN_ROLLOUT = 4;
    public const FLAG_DECISION_OUT_OF_ROLLOUT = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'FLAG_DECISION_UNSPECIFIED' => 0,
        'FLAG_DECISION_ALLOW_LISTED' => 1,
        'FLAG_DECISION_DISABLED' => 2,
        'FLAG_DECISION_EVERYONE' => 3,
        'FLAG_DECISION_IN_ROLLOUT' => 4,
        'FLAG_DECISION_OUT_OF_ROLLOUT' => 5,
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
