<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Author;
use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\StampRef;
use Tokuly\Sdk\Generated\Common\V1\SubjectRef;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.Comment`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Comment extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.Comment';

    public ?string $id = null;
    public ?SubjectRef $subject = null;
    public ?string $parent_id = null;
    public ?Author $author = null;
    public ?string $text = null;
    /** @var list<UserSummary> */
    public array $mentions = [];
    public ?StampRef $stamp = null;
    public ?Image $image = null;
    public ?int $timestamp_seconds = null;
    /** @var string|int|null CommentStatus name */
    public string|int|null $status = null;
    public string|int|null $like_count = null;
    public string|int|null $dislike_count = null;
    public ?int $reply_count = null;
    public ?bool $pinned = null;
    public ?bool $hearted = null;
    public ?bool $edited = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $edited_at = null;
    public ?Author $reply_to = null;
    public ?CommentViewerState $viewer = null;
    /** @var string|int|null HoldReason name */
    public string|int|null $hold_reason = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['subject', 'subject', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\SubjectRef::class]],
        ['parent_id', 'parentId', 3, 'string', 'optional', null],
        ['author', 'author', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Author::class]],
        ['text', 'text', 5, 'string', 'optional', null],
        ['mentions', 'mentions', 6, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['stamp', 'stamp', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\StampRef::class]],
        ['image', 'image', 8, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['timestamp_seconds', 'timestampSeconds', 9, 'int32', 'optional', null],
        ['status', 'status', 10, 'enum', 'optional', ['enum', CommentStatus::class]],
        ['like_count', 'likeCount', 11, 'int64', 'optional', null],
        ['dislike_count', 'dislikeCount', 12, 'int64', 'optional', null],
        ['reply_count', 'replyCount', 13, 'int32', 'optional', null],
        ['pinned', 'pinned', 14, 'bool', 'optional', null],
        ['hearted', 'hearted', 15, 'bool', 'optional', null],
        ['edited', 'edited', 16, 'bool', 'optional', null],
        ['created_at', 'createdAt', 17, 'message', 'optional', 'timestamp'],
        ['edited_at', 'editedAt', 18, 'message', 'optional', 'timestamp'],
        ['reply_to', 'replyTo', 19, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Author::class]],
        ['viewer', 'viewer', 20, 'message', 'optional', ['message', CommentViewerState::class]],
        ['hold_reason', 'holdReason', 21, 'enum', 'optional', ['enum', HoldReason::class]],
        ];
    }
}
