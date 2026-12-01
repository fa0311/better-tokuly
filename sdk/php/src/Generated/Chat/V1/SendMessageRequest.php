<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.SendMessageRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SendMessageRequest extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.SendMessageRequest';

    public ?string $conversation_id = null;
    public ?string $client_id = null;
    public ?string $text = null;
    public ?string $stamp_id = null;
    /** @var list<string> */
    public array $attachment_asset_ids = [];
    public ?LocationShare $location = null;
    public ?string $reply_to_message_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['conversation_id', 'conversationId', 1, 'string', 'optional', null],
        ['client_id', 'clientId', 2, 'string', 'optional', null],
        ['text', 'text', 3, 'string', 'optional', null],
        ['stamp_id', 'stampId', 4, 'string', 'optional', null],
        ['attachment_asset_ids', 'attachmentAssetIds', 5, 'string', 'repeated', null],
        ['location', 'location', 6, 'message', 'optional', ['message', LocationShare::class]],
        ['reply_to_message_id', 'replyToMessageId', 7, 'string', 'optional', null],
        ];
    }
}
