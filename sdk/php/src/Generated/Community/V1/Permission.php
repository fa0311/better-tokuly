<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.community.v1.Permission`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class Permission
{
    public const PERMISSION_UNSPECIFIED = 0;
    public const PERMISSION_POST = 1;
    public const PERMISSION_CREATE_INVITE = 2;
    public const PERMISSION_CREATE_EVENT = 3;
    public const PERMISSION_MODERATE_CONTENT = 4;
    public const PERMISSION_MANAGE_MEMBERS = 5;
    public const PERMISSION_ANNOUNCE = 6;
    public const PERMISSION_REVEAL_AUTHOR = 7;
    public const PERMISSION_VIEW_MODERATION_LOG = 8;
    public const PERMISSION_MANAGE_SAFETY = 9;
    public const PERMISSION_MANAGE_CHANNELS = 10;
    public const PERMISSION_MANAGE_COMMUNITY = 11;
    public const PERMISSION_MANAGE_ROLES = 12;
    public const PERMISSION_TRANSFER_OWNERSHIP = 13;
    public const PERMISSION_DELETE_COMMUNITY = 14;

    /** @var array<string,int> */
    public const VALUES = [
        'PERMISSION_UNSPECIFIED' => 0,
        'PERMISSION_POST' => 1,
        'PERMISSION_CREATE_INVITE' => 2,
        'PERMISSION_CREATE_EVENT' => 3,
        'PERMISSION_MODERATE_CONTENT' => 4,
        'PERMISSION_MANAGE_MEMBERS' => 5,
        'PERMISSION_ANNOUNCE' => 6,
        'PERMISSION_REVEAL_AUTHOR' => 7,
        'PERMISSION_VIEW_MODERATION_LOG' => 8,
        'PERMISSION_MANAGE_SAFETY' => 9,
        'PERMISSION_MANAGE_CHANNELS' => 10,
        'PERMISSION_MANAGE_COMMUNITY' => 11,
        'PERMISSION_MANAGE_ROLES' => 12,
        'PERMISSION_TRANSFER_OWNERSHIP' => 13,
        'PERMISSION_DELETE_COMMUNITY' => 14,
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
