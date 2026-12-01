<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.community.v1.MembershipStatus`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class MembershipStatus
{
    public const MEMBERSHIP_STATUS_UNSPECIFIED = 0;
    public const MEMBERSHIP_STATUS_NONE = 1;
    public const MEMBERSHIP_STATUS_MEMBER = 2;
    public const MEMBERSHIP_STATUS_REQUESTED = 3;
    public const MEMBERSHIP_STATUS_BANNED = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'MEMBERSHIP_STATUS_UNSPECIFIED' => 0,
        'MEMBERSHIP_STATUS_NONE' => 1,
        'MEMBERSHIP_STATUS_MEMBER' => 2,
        'MEMBERSHIP_STATUS_REQUESTED' => 3,
        'MEMBERSHIP_STATUS_BANNED' => 4,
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
