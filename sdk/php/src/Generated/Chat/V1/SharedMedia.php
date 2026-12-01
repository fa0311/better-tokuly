<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Media\V1\Attachment;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.SharedMedia`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SharedMedia extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.SharedMedia';

    public ?string $message_id = null;
    public string|int|null $seq = null;
    public ?string $sender_id = null;
    public ?Attachment $attachment = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['message_id', 'messageId', 1, 'string', 'optional', null],
        ['seq', 'seq', 2, 'int64', 'optional', null],
        ['sender_id', 'senderId', 3, 'string', 'optional', null],
        ['attachment', 'attachment', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Media\V1\Attachment::class]],
        ['created_at', 'createdAt', 5, 'message', 'optional', 'timestamp'],
        ];
    }
}
