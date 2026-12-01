<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Media\V1\Attachment;
use Tokuly\Sdk\Generated\Media\V1\LinkPreview;
use Tokuly\Sdk\Generated\Common\V1\StampRef;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;
use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.Note`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Note extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.Note';

    public ?string $id = null;
    public ?UserSummary $author = null;
    public ?string $text = null;
    /** @var list<Attachment> */
    public array $attachments = [];
    public ?StampRef $stamp = null;
    public ?PlaceTag $place = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    public ?bool $content_warning = null;
    public ?ReplyTarget $reply_to = null;
    public ?QuotedNote $quote = null;
    /** @var list<string> */
    public array $hashtags = [];
    /** @var list<Mention> */
    public array $mentions = [];
    public ?LinkPreview $link_preview = null;
    public ?NoteCounters $counters = null;
    public ?NoteViewerState $viewer = null;
    public ?bool $pinned = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?string $circle_id = null;
    /** @var list<UserSummary> */
    public array $direct_recipients = [];
    public ?string $content_warning_text = null;
    /** @var list<AttachmentDetails> */
    public array $attachment_details = [];
    public ?RichText $body = null;
    public ?Poll $poll = null;
    public ?ChannelRef $channel = null;
    public ?\DateTimeImmutable $edited_at = null;
    public ?int $edit_count = null;
    public ?string $language = null;
    public ?RemoteOrigin $remote = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['author', 'author', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['text', 'text', 3, 'string', 'optional', null],
        ['attachments', 'attachments', 4, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Media\V1\Attachment::class]],
        ['stamp', 'stamp', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\StampRef::class]],
        ['place', 'place', 6, 'message', 'optional', ['message', PlaceTag::class]],
        ['visibility', 'visibility', 7, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['content_warning', 'contentWarning', 8, 'bool', 'optional', null],
        ['reply_to', 'replyTo', 9, 'message', 'optional', ['message', ReplyTarget::class]],
        ['quote', 'quote', 10, 'message', 'optional', ['message', QuotedNote::class]],
        ['hashtags', 'hashtags', 11, 'string', 'repeated', null],
        ['mentions', 'mentions', 12, 'message', 'repeated', ['message', Mention::class]],
        ['link_preview', 'linkPreview', 13, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Media\V1\LinkPreview::class]],
        ['counters', 'counters', 14, 'message', 'optional', ['message', NoteCounters::class]],
        ['viewer', 'viewer', 15, 'message', 'optional', ['message', NoteViewerState::class]],
        ['pinned', 'pinned', 16, 'bool', 'optional', null],
        ['created_at', 'createdAt', 17, 'message', 'optional', 'timestamp'],
        ['circle_id', 'circleId', 18, 'string', 'optional', null],
        ['direct_recipients', 'directRecipients', 19, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['content_warning_text', 'contentWarningText', 20, 'string', 'optional', null],
        ['attachment_details', 'attachmentDetails', 21, 'message', 'repeated', ['message', AttachmentDetails::class]],
        ['body', 'body', 22, 'message', 'optional', ['message', RichText::class]],
        ['poll', 'poll', 23, 'message', 'optional', ['message', Poll::class]],
        ['channel', 'channel', 24, 'message', 'optional', ['message', ChannelRef::class]],
        ['edited_at', 'editedAt', 25, 'message', 'optional', 'timestamp'],
        ['edit_count', 'editCount', 26, 'int32', 'optional', null],
        ['language', 'language', 27, 'string', 'optional', null],
        ['remote', 'remote', 28, 'message', 'optional', ['message', RemoteOrigin::class]],
        ];
    }
}
