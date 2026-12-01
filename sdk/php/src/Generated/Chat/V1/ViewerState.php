<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.ViewerState`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ViewerState extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.ViewerState';

    /** @var string|int|null MemberRole name */
    public string|int|null $role = null;
    /** @var string|int|null RequestState name */
    public string|int|null $request_state = null;
    public ?int $unread_count = null;
    public ?int $unread_mention_count = null;
    public string|int|null $read_seq = null;
    public ?bool $pinned = null;
    public ?bool $muted = null;
    public ?\DateTimeImmutable $muted_until = null;
    public ?bool $archived = null;
    public ?bool $hidden = null;
    public ?\DateTimeImmutable $joined_at = null;
    public string|int|null $history_from_seq = null;
    public ?int $request_messages_left = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['role', 'role', 1, 'enum', 'optional', ['enum', MemberRole::class]],
        ['request_state', 'requestState', 2, 'enum', 'optional', ['enum', RequestState::class]],
        ['unread_count', 'unreadCount', 3, 'int32', 'optional', null],
        ['unread_mention_count', 'unreadMentionCount', 4, 'int32', 'optional', null],
        ['read_seq', 'readSeq', 5, 'int64', 'optional', null],
        ['pinned', 'pinned', 6, 'bool', 'optional', null],
        ['muted', 'muted', 7, 'bool', 'optional', null],
        ['muted_until', 'mutedUntil', 8, 'message', 'optional', 'timestamp'],
        ['archived', 'archived', 9, 'bool', 'optional', null],
        ['hidden', 'hidden', 10, 'bool', 'optional', null],
        ['joined_at', 'joinedAt', 11, 'message', 'optional', 'timestamp'],
        ['history_from_seq', 'historyFromSeq', 12, 'int64', 'optional', null],
        ['request_messages_left', 'requestMessagesLeft', 13, 'int32', 'optional', null],
        ];
    }
}
