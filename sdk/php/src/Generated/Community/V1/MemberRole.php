<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.community.v1.MemberRole`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class MemberRole
{
    public const MEMBER_ROLE_UNSPECIFIED = 0;
    public const MEMBER_ROLE_MEMBER = 1;
    public const MEMBER_ROLE_MODERATOR = 2;
    public const MEMBER_ROLE_ADMIN = 3;
    public const MEMBER_ROLE_OWNER = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'MEMBER_ROLE_UNSPECIFIED' => 0,
        'MEMBER_ROLE_MEMBER' => 1,
        'MEMBER_ROLE_MODERATOR' => 2,
        'MEMBER_ROLE_ADMIN' => 3,
        'MEMBER_ROLE_OWNER' => 4,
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
