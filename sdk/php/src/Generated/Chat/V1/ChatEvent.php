<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.ChatEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ChatEvent extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.ChatEvent';

    public ?MessageCreated $message_created = null;
    public ?MessageUpdated $message_updated = null;
    public ?ReactionChanged $reaction_changed = null;
    public ?ReadReceiptChanged $read_receipt = null;
    public ?TypingChanged $typing = null;
    public ?PresenceChanged $presence = null;
    public ?ConversationUpdated $conversation_updated = null;
    public ?ConversationRemoved $conversation_removed = null;
    public ?CallChanged $call = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['message_created', 'messageCreated', 1, 'message', 'optional', ['message', MessageCreated::class]],
        ['message_updated', 'messageUpdated', 2, 'message', 'optional', ['message', MessageUpdated::class]],
        ['reaction_changed', 'reactionChanged', 3, 'message', 'optional', ['message', ReactionChanged::class]],
        ['read_receipt', 'readReceipt', 4, 'message', 'optional', ['message', ReadReceiptChanged::class]],
        ['typing', 'typing', 5, 'message', 'optional', ['message', TypingChanged::class]],
        ['presence', 'presence', 6, 'message', 'optional', ['message', PresenceChanged::class]],
        ['conversation_updated', 'conversationUpdated', 7, 'message', 'optional', ['message', ConversationUpdated::class]],
        ['conversation_removed', 'conversationRemoved', 8, 'message', 'optional', ['message', ConversationRemoved::class]],
        ['call', 'call', 9, 'message', 'optional', ['message', CallChanged::class]],
        ];
    }
}
