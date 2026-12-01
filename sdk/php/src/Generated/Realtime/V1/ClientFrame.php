<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Realtime\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.realtime.v1.ClientFrame`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ClientFrame extends Message
{
    public const FULL_NAME = 'tokuly.realtime.v1.ClientFrame';

    public string|int|null $id = null;
    public ?Hello $hello = null;
    public ?Ping $ping = null;
    public ?string $location = null;
    public ?Subscribe $subscribe = null;
    public ?Unsubscribe $unsubscribe = null;
    public ?AppState $app_state = null;
    public ?Typing $typing = null;
    public ?ConversationPresence $conversation_presence = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'uint64', 'optional', null],
        ['hello', 'hello', 2, 'message', 'optional', ['message', Hello::class]],
        ['ping', 'ping', 3, 'message', 'optional', ['message', Ping::class]],
        ['location', 'location', 4, 'bytes', 'optional', null],
        ['subscribe', 'subscribe', 5, 'message', 'optional', ['message', Subscribe::class]],
        ['unsubscribe', 'unsubscribe', 6, 'message', 'optional', ['message', Unsubscribe::class]],
        ['app_state', 'appState', 7, 'message', 'optional', ['message', AppState::class]],
        ['typing', 'typing', 8, 'message', 'optional', ['message', Typing::class]],
        ['conversation_presence', 'conversationPresence', 9, 'message', 'optional', ['message', ConversationPresence::class]],
        ];
    }
}
