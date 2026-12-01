<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.live.v1.ChatRole`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ChatRole
{
    public const CHAT_ROLE_UNSPECIFIED = 0;
    public const CHAT_ROLE_VIEWER = 1;
    public const CHAT_ROLE_SUBSCRIBER = 2;
    public const CHAT_ROLE_MODERATOR = 3;
    public const CHAT_ROLE_OWNER = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'CHAT_ROLE_UNSPECIFIED' => 0,
        'CHAT_ROLE_VIEWER' => 1,
        'CHAT_ROLE_SUBSCRIBER' => 2,
        'CHAT_ROLE_MODERATOR' => 3,
        'CHAT_ROLE_OWNER' => 4,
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
