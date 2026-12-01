<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.stamp.v1.UsageContext`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class UsageContext
{
    public const USAGE_CONTEXT_UNSPECIFIED = 0;
    public const USAGE_CONTEXT_CHAT = 1;
    public const USAGE_CONTEXT_LIVE_CHAT = 2;
    public const USAGE_CONTEXT_COMMENT = 3;
    public const USAGE_CONTEXT_NOTE = 4;
    public const USAGE_CONTEXT_MAP = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'USAGE_CONTEXT_UNSPECIFIED' => 0,
        'USAGE_CONTEXT_CHAT' => 1,
        'USAGE_CONTEXT_LIVE_CHAT' => 2,
        'USAGE_CONTEXT_COMMENT' => 3,
        'USAGE_CONTEXT_NOTE' => 4,
        'USAGE_CONTEXT_MAP' => 5,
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
