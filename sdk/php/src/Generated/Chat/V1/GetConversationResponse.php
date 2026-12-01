<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.GetConversationResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetConversationResponse extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.GetConversationResponse';

    public ?Conversation $conversation = null;
    /** @var list<ReadCursor> */
    public array $read_cursors = [];
    /** @var list<string> */
    public array $present_user_ids = [];
    public ?PovRequest $open_pov_request = null;
    public ?Call $active_call = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['conversation', 'conversation', 1, 'message', 'optional', ['message', Conversation::class]],
        ['read_cursors', 'readCursors', 2, 'message', 'repeated', ['message', ReadCursor::class]],
        ['present_user_ids', 'presentUserIds', 3, 'string', 'repeated', null],
        ['open_pov_request', 'openPovRequest', 4, 'message', 'optional', ['message', PovRequest::class]],
        ['active_call', 'activeCall', 5, 'message', 'optional', ['message', Call::class]],
        ];
    }
}
