<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.MarkReadResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class MarkReadResponse extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.MarkReadResponse';

    public string|int|null $read_seq = null;
    public ?int $unread_count = null;
    public ?UnreadCounts $unread = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['read_seq', 'readSeq', 1, 'int64', 'optional', null],
        ['unread_count', 'unreadCount', 2, 'int32', 'optional', null],
        ['unread', 'unread', 3, 'message', 'optional', ['message', UnreadCounts::class]],
        ];
    }
}
