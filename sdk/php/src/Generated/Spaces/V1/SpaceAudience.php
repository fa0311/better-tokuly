<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.spaces.v1.SpaceAudience`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class SpaceAudience
{
    public const SPACE_AUDIENCE_UNSPECIFIED = 0;
    public const SPACE_AUDIENCE_PUBLIC = 1;
    public const SPACE_AUDIENCE_FRIENDS = 2;
    public const SPACE_AUDIENCE_INVITED = 3;

    /** @var array<string,int> */
    public const VALUES = [
        'SPACE_AUDIENCE_UNSPECIFIED' => 0,
        'SPACE_AUDIENCE_PUBLIC' => 1,
        'SPACE_AUDIENCE_FRIENDS' => 2,
        'SPACE_AUDIENCE_INVITED' => 3,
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
