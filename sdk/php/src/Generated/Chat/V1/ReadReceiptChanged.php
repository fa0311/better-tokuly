<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.ReadReceiptChanged`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ReadReceiptChanged extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.ReadReceiptChanged';

    public ?string $conversation_id = null;
    public ?string $user_id = null;
    public string|int|null $read_seq = null;
    public ?\DateTimeImmutable $read_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['conversation_id', 'conversationId', 1, 'string', 'optional', null],
        ['user_id', 'userId', 2, 'string', 'optional', null],
        ['read_seq', 'readSeq', 3, 'int64', 'optional', null],
        ['read_at', 'readAt', 4, 'message', 'optional', 'timestamp'],
        ];
    }
}
