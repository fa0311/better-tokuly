<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.ListMessagesResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListMessagesResponse extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.ListMessagesResponse';

    /** @var list<Message> */
    public array $messages = [];
    public ?string $older_cursor = null;
    public ?bool $has_older = null;
    public ?string $newer_cursor = null;
    public ?bool $has_newer = null;
    /** @var list<ReadCursor> */
    public array $read_cursors = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['messages', 'messages', 1, 'message', 'repeated', ['message', Message::class]],
        ['older_cursor', 'olderCursor', 2, 'string', 'optional', null],
        ['has_older', 'hasOlder', 3, 'bool', 'optional', null],
        ['newer_cursor', 'newerCursor', 4, 'string', 'optional', null],
        ['has_newer', 'hasNewer', 5, 'bool', 'optional', null],
        ['read_cursors', 'readCursors', 6, 'message', 'repeated', ['message', ReadCursor::class]],
        ];
    }
}
