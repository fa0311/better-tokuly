<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.PovRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PovRequest extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.PovRequest';

    public ?string $id = null;
    public ?string $conversation_id = null;
    public ?string $requester_id = null;
    public ?string $target_id = null;
    public ?string $note = null;
    /** @var string|int|null PovState name */
    public string|int|null $state = null;
    public ?\DateTimeImmutable $expires_at = null;
    public ?string $request_message_id = null;
    public ?string $reply_message_id = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $answered_at = null;
    public ?bool $saved = null;
    public ?\DateTimeImmutable $reply_expires_at = null;
    public ?bool $reply_expired = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['conversation_id', 'conversationId', 2, 'string', 'optional', null],
        ['requester_id', 'requesterId', 3, 'string', 'optional', null],
        ['target_id', 'targetId', 4, 'string', 'optional', null],
        ['note', 'note', 5, 'string', 'optional', null],
        ['state', 'state', 6, 'enum', 'optional', ['enum', PovState::class]],
        ['expires_at', 'expiresAt', 7, 'message', 'optional', 'timestamp'],
        ['request_message_id', 'requestMessageId', 8, 'string', 'optional', null],
        ['reply_message_id', 'replyMessageId', 9, 'string', 'optional', null],
        ['created_at', 'createdAt', 10, 'message', 'optional', 'timestamp'],
        ['answered_at', 'answeredAt', 11, 'message', 'optional', 'timestamp'],
        ['saved', 'saved', 12, 'bool', 'optional', null],
        ['reply_expires_at', 'replyExpiresAt', 13, 'message', 'optional', 'timestamp'],
        ['reply_expired', 'replyExpired', 14, 'bool', 'optional', null],
        ];
    }
}
