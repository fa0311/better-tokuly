<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Media\V1\Attachment;
use Tokuly\Sdk\Generated\Media\V1\LinkPreview;
use Tokuly\Sdk\Generated\Common\V1\StampRef;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message as MessageBase;

/**
 * Generated value object for `tokuly.chat.v1.Message`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Message extends MessageBase
{
    public const FULL_NAME = 'tokuly.chat.v1.Message';

    public ?string $id = null;
    public ?string $conversation_id = null;
    public string|int|null $seq = null;
    public ?UserSummary $sender = null;
    /** @var string|int|null MessageKind name */
    public string|int|null $kind = null;
    public ?string $client_id = null;
    public ?string $text = null;
    /** @var list<Mention> */
    public array $mentions = [];
    public ?bool $mentions_everyone = null;
    public ?int $big_emoji_count = null;
    public ?StampRef $stamp = null;
    /** @var list<Attachment> */
    public array $attachments = [];
    public ?LocationShare $location = null;
    public ?LinkPreview $link_preview = null;
    public ?ReplyReference $reply_to = null;
    public ?bool $forwarded = null;
    public ?SystemEvent $system = null;
    public ?CallSummary $call = null;
    public ?PovRequest $pov_request = null;
    public ?PovReply $pov_reply = null;
    /** @var list<ReactionCount> */
    public array $reactions = [];
    public ?bool $pinned = null;
    public ?int $read_count = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $edited_at = null;
    public ?bool $deleted = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['conversation_id', 'conversationId', 2, 'string', 'optional', null],
        ['seq', 'seq', 3, 'int64', 'optional', null],
        ['sender', 'sender', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['kind', 'kind', 5, 'enum', 'optional', ['enum', MessageKind::class]],
        ['client_id', 'clientId', 6, 'string', 'optional', null],
        ['text', 'text', 7, 'string', 'optional', null],
        ['mentions', 'mentions', 8, 'message', 'repeated', ['message', Mention::class]],
        ['mentions_everyone', 'mentionsEveryone', 9, 'bool', 'optional', null],
        ['big_emoji_count', 'bigEmojiCount', 10, 'int32', 'optional', null],
        ['stamp', 'stamp', 11, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\StampRef::class]],
        ['attachments', 'attachments', 12, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Media\V1\Attachment::class]],
        ['location', 'location', 13, 'message', 'optional', ['message', LocationShare::class]],
        ['link_preview', 'linkPreview', 14, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Media\V1\LinkPreview::class]],
        ['reply_to', 'replyTo', 15, 'message', 'optional', ['message', ReplyReference::class]],
        ['forwarded', 'forwarded', 16, 'bool', 'optional', null],
        ['system', 'system', 17, 'message', 'optional', ['message', SystemEvent::class]],
        ['call', 'call', 18, 'message', 'optional', ['message', CallSummary::class]],
        ['pov_request', 'povRequest', 19, 'message', 'optional', ['message', PovRequest::class]],
        ['pov_reply', 'povReply', 20, 'message', 'optional', ['message', PovReply::class]],
        ['reactions', 'reactions', 21, 'message', 'repeated', ['message', ReactionCount::class]],
        ['pinned', 'pinned', 22, 'bool', 'optional', null],
        ['read_count', 'readCount', 23, 'int32', 'optional', null],
        ['created_at', 'createdAt', 24, 'message', 'optional', 'timestamp'],
        ['edited_at', 'editedAt', 25, 'message', 'optional', 'timestamp'],
        ['deleted', 'deleted', 26, 'bool', 'optional', null],
        ];
    }
}
