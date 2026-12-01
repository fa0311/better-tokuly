<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.community.v1.ModerationAction`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ModerationAction
{
    public const MODERATION_ACTION_UNSPECIFIED = 0;
    public const MODERATION_ACTION_MEMBER_REMOVED = 1;
    public const MODERATION_ACTION_MEMBER_BANNED = 2;
    public const MODERATION_ACTION_MEMBER_UNBANNED = 3;
    public const MODERATION_ACTION_MEMBER_TIMED_OUT = 4;
    public const MODERATION_ACTION_TIMEOUT_CLEARED = 5;
    public const MODERATION_ACTION_ROLE_CHANGED = 6;
    public const MODERATION_ACTION_OWNERSHIP_TRANSFERRED = 7;
    public const MODERATION_ACTION_JOIN_REQUEST_APPROVED = 8;
    public const MODERATION_ACTION_JOIN_REQUEST_DECLINED = 9;
    public const MODERATION_ACTION_THREAD_DELETED = 10;
    public const MODERATION_ACTION_REPLY_DELETED = 11;
    public const MODERATION_ACTION_POST_HIDDEN = 12;
    public const MODERATION_ACTION_POST_RESTORED = 13;
    public const MODERATION_ACTION_POST_REMOVED = 14;
    public const MODERATION_ACTION_THREAD_PINNED = 15;
    public const MODERATION_ACTION_THREAD_UNPINNED = 16;
    public const MODERATION_ACTION_THREAD_LOCKED = 17;
    public const MODERATION_ACTION_THREAD_UNLOCKED = 18;
    public const MODERATION_ACTION_ANNOUNCEMENT_SET = 19;
    public const MODERATION_ACTION_ANNOUNCEMENT_CLEARED = 20;
    public const MODERATION_ACTION_AUTHOR_REVEALED = 21;
    public const MODERATION_ACTION_SAFETY_SETTINGS_CHANGED = 22;
    public const MODERATION_ACTION_SLOW_MODE_CHANGED = 23;
    public const MODERATION_ACTION_CHANNEL_CREATED = 24;
    public const MODERATION_ACTION_CHANNEL_UPDATED = 25;
    public const MODERATION_ACTION_CHANNEL_DELETED = 26;
    public const MODERATION_ACTION_COMMUNITY_UPDATED = 27;
    public const MODERATION_ACTION_CONTENT_TAKEN_DOWN = 28;
    public const MODERATION_ACTION_EVENT_REMOVED = 29;
    public const MODERATION_ACTION_INVITE_REVOKED = 30;

    /** @var array<string,int> */
    public const VALUES = [
        'MODERATION_ACTION_UNSPECIFIED' => 0,
        'MODERATION_ACTION_MEMBER_REMOVED' => 1,
        'MODERATION_ACTION_MEMBER_BANNED' => 2,
        'MODERATION_ACTION_MEMBER_UNBANNED' => 3,
        'MODERATION_ACTION_MEMBER_TIMED_OUT' => 4,
        'MODERATION_ACTION_TIMEOUT_CLEARED' => 5,
        'MODERATION_ACTION_ROLE_CHANGED' => 6,
        'MODERATION_ACTION_OWNERSHIP_TRANSFERRED' => 7,
        'MODERATION_ACTION_JOIN_REQUEST_APPROVED' => 8,
        'MODERATION_ACTION_JOIN_REQUEST_DECLINED' => 9,
        'MODERATION_ACTION_THREAD_DELETED' => 10,
        'MODERATION_ACTION_REPLY_DELETED' => 11,
        'MODERATION_ACTION_POST_HIDDEN' => 12,
        'MODERATION_ACTION_POST_RESTORED' => 13,
        'MODERATION_ACTION_POST_REMOVED' => 14,
        'MODERATION_ACTION_THREAD_PINNED' => 15,
        'MODERATION_ACTION_THREAD_UNPINNED' => 16,
        'MODERATION_ACTION_THREAD_LOCKED' => 17,
        'MODERATION_ACTION_THREAD_UNLOCKED' => 18,
        'MODERATION_ACTION_ANNOUNCEMENT_SET' => 19,
        'MODERATION_ACTION_ANNOUNCEMENT_CLEARED' => 20,
        'MODERATION_ACTION_AUTHOR_REVEALED' => 21,
        'MODERATION_ACTION_SAFETY_SETTINGS_CHANGED' => 22,
        'MODERATION_ACTION_SLOW_MODE_CHANGED' => 23,
        'MODERATION_ACTION_CHANNEL_CREATED' => 24,
        'MODERATION_ACTION_CHANNEL_UPDATED' => 25,
        'MODERATION_ACTION_CHANNEL_DELETED' => 26,
        'MODERATION_ACTION_COMMUNITY_UPDATED' => 27,
        'MODERATION_ACTION_CONTENT_TAKEN_DOWN' => 28,
        'MODERATION_ACTION_EVENT_REMOVED' => 29,
        'MODERATION_ACTION_INVITE_REVOKED' => 30,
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
