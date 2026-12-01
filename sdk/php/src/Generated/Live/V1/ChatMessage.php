<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Author;
use Tokuly\Sdk\Generated\Common\V1\StampRef;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.ChatMessage`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ChatMessage extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.ChatMessage';

    public ?string $id = null;
    public ?string $stream_id = null;
    /** @var string|int|null ChatMessageKind name */
    public string|int|null $kind = null;
    public ?Author $author = null;
    /** @var string|int|null ChatRole name */
    public string|int|null $role = null;
    public ?string $text = null;
    public ?StampRef $stamp = null;
    public ?ChatGift $gift = null;
    public ?ChatNotice $notice = null;
    public string|int|null $offset_ms = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['stream_id', 'streamId', 2, 'string', 'optional', null],
        ['kind', 'kind', 3, 'enum', 'optional', ['enum', ChatMessageKind::class]],
        ['author', 'author', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Author::class]],
        ['role', 'role', 5, 'enum', 'optional', ['enum', ChatRole::class]],
        ['text', 'text', 6, 'string', 'optional', null],
        ['stamp', 'stamp', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\StampRef::class]],
        ['gift', 'gift', 8, 'message', 'optional', ['message', ChatGift::class]],
        ['notice', 'notice', 9, 'message', 'optional', ['message', ChatNotice::class]],
        ['offset_ms', 'offsetMs', 10, 'int64', 'optional', null],
        ['created_at', 'createdAt', 11, 'message', 'optional', 'timestamp'],
        ];
    }
}
