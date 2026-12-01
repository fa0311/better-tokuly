<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Common\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.common.v1.Visibility`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class Visibility
{
    public const VISIBILITY_UNSPECIFIED = 0;
    public const VISIBILITY_PUBLIC = 1;
    public const VISIBILITY_NO_FEED = 2;
    public const VISIBILITY_UNLISTED = 3;
    public const VISIBILITY_FRIENDS = 4;
    public const VISIBILITY_PRIVATE = 5;
    public const VISIBILITY_FOLLOWERS = 6;
    public const VISIBILITY_CLOSE_FRIENDS = 7;
    public const VISIBILITY_CIRCLE = 8;

    /** @var array<string,int> */
    public const VALUES = [
        'VISIBILITY_UNSPECIFIED' => 0,
        'VISIBILITY_PUBLIC' => 1,
        'VISIBILITY_NO_FEED' => 2,
        'VISIBILITY_UNLISTED' => 3,
        'VISIBILITY_FRIENDS' => 4,
        'VISIBILITY_PRIVATE' => 5,
        'VISIBILITY_FOLLOWERS' => 6,
        'VISIBILITY_CLOSE_FRIENDS' => 7,
        'VISIBILITY_CIRCLE' => 8,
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
