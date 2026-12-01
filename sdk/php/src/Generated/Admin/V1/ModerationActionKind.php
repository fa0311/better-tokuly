<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.admin.v1.ModerationActionKind`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ModerationActionKind
{
    public const MODERATION_ACTION_KIND_UNSPECIFIED = 0;
    public const MODERATION_ACTION_KIND_DISMISS = 1;
    public const MODERATION_ACTION_KIND_REMOVE_CONTENT = 2;
    public const MODERATION_ACTION_KIND_WARN = 3;
    public const MODERATION_ACTION_KIND_SUSPEND = 4;
    public const MODERATION_ACTION_KIND_BAN = 5;
    public const MODERATION_ACTION_KIND_UNSUSPEND = 6;

    /** @var array<string,int> */
    public const VALUES = [
        'MODERATION_ACTION_KIND_UNSPECIFIED' => 0,
        'MODERATION_ACTION_KIND_DISMISS' => 1,
        'MODERATION_ACTION_KIND_REMOVE_CONTENT' => 2,
        'MODERATION_ACTION_KIND_WARN' => 3,
        'MODERATION_ACTION_KIND_SUSPEND' => 4,
        'MODERATION_ACTION_KIND_BAN' => 5,
        'MODERATION_ACTION_KIND_UNSUSPEND' => 6,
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
