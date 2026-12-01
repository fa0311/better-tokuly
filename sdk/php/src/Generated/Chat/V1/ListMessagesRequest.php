<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.ListMessagesRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListMessagesRequest extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.ListMessagesRequest';

    public ?string $conversation_id = null;
    public ?int $limit = null;
    public ?string $before = null;
    public ?string $after = null;
    public ?string $around_message_id = null;
    public ?bool $around_unread = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['conversation_id', 'conversationId', 1, 'string', 'optional', null],
        ['limit', 'limit', 2, 'int32', 'optional', null],
        ['before', 'before', 3, 'string', 'optional', null],
        ['after', 'after', 4, 'string', 'optional', null],
        ['around_message_id', 'aroundMessageId', 5, 'string', 'optional', null],
        ['around_unread', 'aroundUnread', 6, 'bool', 'optional', null],
        ];
    }
}
