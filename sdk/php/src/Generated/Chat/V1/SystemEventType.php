<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.chat.v1.SystemEventType`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class SystemEventType
{
    public const SYSTEM_EVENT_TYPE_UNSPECIFIED = 0;
    public const SYSTEM_EVENT_TYPE_GROUP_CREATED = 1;
    public const SYSTEM_EVENT_TYPE_MEMBERS_ADDED = 2;
    public const SYSTEM_EVENT_TYPE_MEMBER_LEFT = 3;
    public const SYSTEM_EVENT_TYPE_MEMBER_REMOVED = 4;
    public const SYSTEM_EVENT_TYPE_GROUP_RENAMED = 5;
    public const SYSTEM_EVENT_TYPE_ICON_CHANGED = 6;
    public const SYSTEM_EVENT_TYPE_OWNER_CHANGED = 7;
    public const SYSTEM_EVENT_TYPE_ADMIN_ADDED = 8;
    public const SYSTEM_EVENT_TYPE_ADMIN_REMOVED = 9;
    public const SYSTEM_EVENT_TYPE_MESSAGE_PINNED = 10;
    public const SYSTEM_EVENT_TYPE_NOTICE = 11;

    /** @var array<string,int> */
    public const VALUES = [
        'SYSTEM_EVENT_TYPE_UNSPECIFIED' => 0,
        'SYSTEM_EVENT_TYPE_GROUP_CREATED' => 1,
        'SYSTEM_EVENT_TYPE_MEMBERS_ADDED' => 2,
        'SYSTEM_EVENT_TYPE_MEMBER_LEFT' => 3,
        'SYSTEM_EVENT_TYPE_MEMBER_REMOVED' => 4,
        'SYSTEM_EVENT_TYPE_GROUP_RENAMED' => 5,
        'SYSTEM_EVENT_TYPE_ICON_CHANGED' => 6,
        'SYSTEM_EVENT_TYPE_OWNER_CHANGED' => 7,
        'SYSTEM_EVENT_TYPE_ADMIN_ADDED' => 8,
        'SYSTEM_EVENT_TYPE_ADMIN_REMOVED' => 9,
        'SYSTEM_EVENT_TYPE_MESSAGE_PINNED' => 10,
        'SYSTEM_EVENT_TYPE_NOTICE' => 11,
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
