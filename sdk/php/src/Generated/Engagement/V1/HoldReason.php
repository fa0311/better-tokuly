<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.engagement.v1.HoldReason`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class HoldReason
{
    public const HOLD_REASON_UNSPECIFIED = 0;
    public const HOLD_REASON_REVIEW_ALL = 1;
    public const HOLD_REASON_BLOCKED_WORD = 2;
    public const HOLD_REASON_LINK = 3;
    public const HOLD_REASON_HIDDEN_BY_OWNER = 4;
    public const HOLD_REASON_BLOCKED_COMMENTER = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'HOLD_REASON_UNSPECIFIED' => 0,
        'HOLD_REASON_REVIEW_ALL' => 1,
        'HOLD_REASON_BLOCKED_WORD' => 2,
        'HOLD_REASON_LINK' => 3,
        'HOLD_REASON_HIDDEN_BY_OWNER' => 4,
        'HOLD_REASON_BLOCKED_COMMENTER' => 5,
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
