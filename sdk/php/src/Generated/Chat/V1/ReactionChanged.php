<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.ReactionChanged`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ReactionChanged extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.ReactionChanged';

    public ?string $conversation_id = null;
    public ?string $message_id = null;
    public ?string $emoji = null;
    public ?string $user_id = null;
    public ?bool $added = null;
    public ?int $count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['conversation_id', 'conversationId', 1, 'string', 'optional', null],
        ['message_id', 'messageId', 2, 'string', 'optional', null],
        ['emoji', 'emoji', 3, 'string', 'optional', null],
        ['user_id', 'userId', 4, 'string', 'optional', null],
        ['added', 'added', 5, 'bool', 'optional', null],
        ['count', 'count', 6, 'int32', 'optional', null],
        ];
    }
}
