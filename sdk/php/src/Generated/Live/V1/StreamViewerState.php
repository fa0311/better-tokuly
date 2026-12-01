<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.StreamViewerState`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StreamViewerState extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.StreamViewerState';

    public ?bool $is_owner = null;
    public ?bool $is_moderator = null;
    public ?bool $reminder_set = null;
    public ?bool $subscribed = null;
    public ?bool $can_chat = null;
    public ?string $chat_block_reason = null;
    public ?\DateTimeImmutable $chat_blocked_until = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['is_owner', 'isOwner', 1, 'bool', 'optional', null],
        ['is_moderator', 'isModerator', 2, 'bool', 'optional', null],
        ['reminder_set', 'reminderSet', 3, 'bool', 'optional', null],
        ['subscribed', 'subscribed', 4, 'bool', 'optional', null],
        ['can_chat', 'canChat', 5, 'bool', 'optional', null],
        ['chat_block_reason', 'chatBlockReason', 6, 'string', 'optional', null],
        ['chat_blocked_until', 'chatBlockedUntil', 7, 'message', 'optional', 'timestamp'],
        ];
    }
}
