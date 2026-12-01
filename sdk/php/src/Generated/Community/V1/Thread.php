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
 * Generated value object for `tokuly.community.v1.Thread`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Thread extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.Thread';

    public ?string $id = null;
    public ?string $short_id = null;
    public ?string $community_id = null;
    public ?string $channel_id = null;
    public ?UserSummary $author = null;
    public ?Pseudonym $pseudonym = null;
    public ?string $title = null;
    public ?string $body = null;
    /** @var list<Mention> */
    public array $mentions = [];
    /** @var list<Image> */
    public array $images = [];
    public ?StampRef $stamp = null;
    public ?Poll $poll = null;
    /** @var list<string> */
    public array $tags = [];
    public ?bool $pinned = null;
    public ?bool $locked = null;
    public ?bool $announcement = null;
    /** @var string|int|null PostState name */
    public string|int|null $state = null;
    /** @var string|int|null HiddenReason name */
    public string|int|null $hidden_reason = null;
    public ?int $reply_count = null;
    public string|int|null $like_count = null;
    public ?int $comment_count = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $edited_at = null;
    public ?\DateTimeImmutable $last_activity_at = null;
    public ?string $path = null;
    public ?ThreadViewer $viewer = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['short_id', 'shortId', 2, 'string', 'optional', null],
        ['community_id', 'communityId', 3, 'string', 'optional', null],
        ['channel_id', 'channelId', 4, 'string', 'optional', null],
        ['author', 'author', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['pseudonym', 'pseudonym', 6, 'message', 'optional', ['message', Pseudonym::class]],
        ['title', 'title', 7, 'string', 'optional', null],
        ['body', 'body', 8, 'string', 'optional', null],
        ['mentions', 'mentions', 9, 'message', 'repeated', ['message', Mention::class]],
        ['images', 'images', 10, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['stamp', 'stamp', 11, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\StampRef::class]],
        ['poll', 'poll', 12, 'message', 'optional', ['message', Poll::class]],
        ['tags', 'tags', 13, 'string', 'repeated', null],
        ['pinned', 'pinned', 14, 'bool', 'optional', null],
        ['locked', 'locked', 15, 'bool', 'optional', null],
        ['announcement', 'announcement', 16, 'bool', 'optional', null],
        ['state', 'state', 17, 'enum', 'optional', ['enum', PostState::class]],
        ['hidden_reason', 'hiddenReason', 18, 'enum', 'optional', ['enum', HiddenReason::class]],
        ['reply_count', 'replyCount', 19, 'int32', 'optional', null],
        ['like_count', 'likeCount', 20, 'int64', 'optional', null],
        ['comment_count', 'commentCount', 21, 'int32', 'optional', null],
        ['created_at', 'createdAt', 22, 'message', 'optional', 'timestamp'],
        ['edited_at', 'editedAt', 23, 'message', 'optional', 'timestamp'],
        ['last_activity_at', 'lastActivityAt', 24, 'message', 'optional', 'timestamp'],
        ['path', 'path', 25, 'string', 'optional', null],
        ['viewer', 'viewer', 26, 'message', 'optional', ['message', ThreadViewer::class]],
        ];
    }
}
