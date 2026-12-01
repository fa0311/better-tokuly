<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.UnreadCounts`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UnreadCounts extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.UnreadCounts';

    public ?int $badge = null;
    public ?int $unread_conversations = null;
    public ?int $pending_requests = null;
    public ?int $archived_unread = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['badge', 'badge', 1, 'int32', 'optional', null],
        ['unread_conversations', 'unreadConversations', 2, 'int32', 'optional', null],
        ['pending_requests', 'pendingRequests', 3, 'int32', 'optional', null],
        ['archived_unread', 'archivedUnread', 4, 'int32', 'optional', null],
        ];
    }
}
