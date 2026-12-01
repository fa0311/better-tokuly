<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.social.v1.FriendSource`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class FriendSource
{
    public const FRIEND_SOURCE_UNSPECIFIED = 0;
    public const FRIEND_SOURCE_HANDLE = 1;
    public const FRIEND_SOURCE_QR = 2;
    public const FRIEND_SOURCE_INVITE_LINK = 3;
    public const FRIEND_SOURCE_NEARBY = 4;
    public const FRIEND_SOURCE_BUMP = 5;
    public const FRIEND_SOURCE_SUGGESTION = 6;
    public const FRIEND_SOURCE_CONTACTS = 7;
    public const FRIEND_SOURCE_PROFILE = 8;

    /** @var array<string,int> */
    public const VALUES = [
        'FRIEND_SOURCE_UNSPECIFIED' => 0,
        'FRIEND_SOURCE_HANDLE' => 1,
        'FRIEND_SOURCE_QR' => 2,
        'FRIEND_SOURCE_INVITE_LINK' => 3,
        'FRIEND_SOURCE_NEARBY' => 4,
        'FRIEND_SOURCE_BUMP' => 5,
        'FRIEND_SOURCE_SUGGESTION' => 6,
        'FRIEND_SOURCE_CONTACTS' => 7,
        'FRIEND_SOURCE_PROFILE' => 8,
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
