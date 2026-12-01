<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.CreateNoteRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateNoteRequest extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.CreateNoteRequest';

    public ?string $text = null;
    /** @var list<string> */
    public array $asset_ids = [];
    public ?string $stamp_id = null;
    public ?PlaceTag $place = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    public ?string $reply_to_id = null;
    public ?string $quote_of_id = null;
    public ?bool $content_warning = null;
    public ?string $idempotency_key = null;
    public ?string $circle_id = null;
    /** @var list<string> */
    public array $direct_user_ids = [];
    public ?string $content_warning_text = null;
    /** @var list<AttachmentDetailsInput> */
    public array $attachment_details = [];
    public ?PollInput $poll = null;
    public ?string $channel_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['text', 'text', 1, 'string', 'optional', null],
        ['asset_ids', 'assetIds', 2, 'string', 'repeated', null],
        ['stamp_id', 'stampId', 3, 'string', 'optional', null],
        ['place', 'place', 4, 'message', 'optional', ['message', PlaceTag::class]],
        ['visibility', 'visibility', 5, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['reply_to_id', 'replyToId', 6, 'string', 'optional', null],
        ['quote_of_id', 'quoteOfId', 7, 'string', 'optional', null],
        ['content_warning', 'contentWarning', 8, 'bool', 'optional', null],
        ['idempotency_key', 'idempotencyKey', 9, 'string', 'optional', null],
        ['circle_id', 'circleId', 10, 'string', 'optional', null],
        ['direct_user_ids', 'directUserIds', 11, 'string', 'repeated', null],
        ['content_warning_text', 'contentWarningText', 12, 'string', 'optional', null],
        ['attachment_details', 'attachmentDetails', 13, 'message', 'repeated', ['message', AttachmentDetailsInput::class]],
        ['poll', 'poll', 14, 'message', 'optional', ['message', PollInput::class]],
        ['channel_id', 'channelId', 15, 'string', 'optional', null],
        ];
    }
}
