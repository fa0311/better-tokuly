<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.ReplyReference`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ReplyReference extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.ReplyReference';

    public ?string $message_id = null;
    public string|int|null $seq = null;
    public ?UserSummary $sender = null;
    /** @var string|int|null MessageKind name */
    public string|int|null $kind = null;
    public ?string $text = null;
    public ?string $thumbnail_url = null;
    public ?bool $unavailable = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['message_id', 'messageId', 1, 'string', 'optional', null],
        ['seq', 'seq', 2, 'int64', 'optional', null],
        ['sender', 'sender', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['kind', 'kind', 4, 'enum', 'optional', ['enum', MessageKind::class]],
        ['text', 'text', 5, 'string', 'optional', null],
        ['thumbnail_url', 'thumbnailUrl', 6, 'string', 'optional', null],
        ['unavailable', 'unavailable', 7, 'bool', 'optional', null],
        ];
    }
}
