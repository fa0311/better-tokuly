<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\StampRef;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.Reply`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Reply extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.Reply';

    public ?string $id = null;
    public ?string $thread_id = null;
    public ?string $community_id = null;
    public ?UserSummary $author = null;
    public ?Pseudonym $pseudonym = null;
    public ?string $body = null;
    /** @var list<Mention> */
    public array $mentions = [];
    /** @var list<Image> */
    public array $images = [];
    public ?StampRef $stamp = null;
    public ?QuotedReply $reply_to = null;
    /** @var string|int|null PostState name */
    public string|int|null $state = null;
    /** @var string|int|null HiddenReason name */
    public string|int|null $hidden_reason = null;
    public string|int|null $like_count = null;
    public ?int $comment_count = null;
    public ?int $number = null;
    public ?bool $by_thread_author = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $edited_at = null;
    public ?ReplyViewer $viewer = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['thread_id', 'threadId', 2, 'string', 'optional', null],
        ['community_id', 'communityId', 3, 'string', 'optional', null],
        ['author', 'author', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['pseudonym', 'pseudonym', 5, 'message', 'optional', ['message', Pseudonym::class]],
        ['body', 'body', 6, 'string', 'optional', null],
        ['mentions', 'mentions', 7, 'message', 'repeated', ['message', Mention::class]],
        ['images', 'images', 8, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['stamp', 'stamp', 9, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\StampRef::class]],
        ['reply_to', 'replyTo', 10, 'message', 'optional', ['message', QuotedReply::class]],
        ['state', 'state', 11, 'enum', 'optional', ['enum', PostState::class]],
        ['hidden_reason', 'hiddenReason', 12, 'enum', 'optional', ['enum', HiddenReason::class]],
        ['like_count', 'likeCount', 13, 'int64', 'optional', null],
        ['comment_count', 'commentCount', 14, 'int32', 'optional', null],
        ['number', 'number', 15, 'int32', 'optional', null],
        ['by_thread_author', 'byThreadAuthor', 16, 'bool', 'optional', null],
        ['created_at', 'createdAt', 17, 'message', 'optional', 'timestamp'],
        ['edited_at', 'editedAt', 18, 'message', 'optional', 'timestamp'],
        ['viewer', 'viewer', 19, 'message', 'optional', ['message', ReplyViewer::class]],
        ];
    }
}
