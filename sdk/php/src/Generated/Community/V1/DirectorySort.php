<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.community.v1.DirectorySort`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class DirectorySort
{
    public const DIRECTORY_SORT_UNSPECIFIED = 0;
    public const DIRECTORY_SORT_MEMBERS = 1;
    public const DIRECTORY_SORT_NEW = 2;
    public const DIRECTORY_SORT_ACTIVE = 3;

    /** @var array<string,int> */
    public const VALUES = [
        'DIRECTORY_SORT_UNSPECIFIED' => 0,
        'DIRECTORY_SORT_MEMBERS' => 1,
        'DIRECTORY_SORT_NEW' => 2,
        'DIRECTORY_SORT_ACTIVE' => 3,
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
