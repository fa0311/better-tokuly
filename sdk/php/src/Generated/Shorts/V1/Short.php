<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\ChannelSummary;
use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\SubjectRef;
use Tokuly\Sdk\Generated\Media\V1\VideoInfo;
use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.shorts.v1.Short`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Short extends Message
{
    public const FULL_NAME = 'tokuly.shorts.v1.Short';

    public ?string $id = null;
    public ?string $short_id = null;
    public ?ChannelSummary $channel = null;
    public ?string $caption = null;
    /** @var list<string> */
    public array $hashtags = [];
    /** @var list<Mention> */
    public array $mentions = [];
    public ?Image $cover = null;
    /** @var string|int|null CoverKind name */
    public string|int|null $cover_kind = null;
    public ?VideoInfo $playback = null;
    public ?float $duration_seconds = null;
    public ?int $width = null;
    public ?int $height = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    /** @var string|int|null ShortStatus name */
    public string|int|null $status = null;
    public ?bool $comments_enabled = null;
    public ?bool $allow_remix = null;
    public ?bool $allow_duet = null;
    public ?Sound $sound = null;
    public ?RemixSource $remix_of = null;
    public ?SubjectRef $source = null;
    public string|int|null $view_count = null;
    public string|int|null $like_count = null;
    public string|int|null $comment_count = null;
    public string|int|null $share_count = null;
    public string|int|null $save_count = null;
    public ?bool $pinned = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $published_at = null;
    public ?ShortViewerState $viewer = null;
    public ?ShortStudioInfo $studio = null;
    public ?string $share_url = null;
    public string|int|null $remix_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['short_id', 'shortId', 2, 'string', 'optional', null],
        ['channel', 'channel', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\ChannelSummary::class]],
        ['caption', 'caption', 4, 'string', 'optional', null],
        ['hashtags', 'hashtags', 5, 'string', 'repeated', null],
        ['mentions', 'mentions', 6, 'message', 'repeated', ['message', Mention::class]],
        ['cover', 'cover', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['cover_kind', 'coverKind', 8, 'enum', 'optional', ['enum', CoverKind::class]],
        ['playback', 'playback', 9, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Media\V1\VideoInfo::class]],
        ['duration_seconds', 'durationSeconds', 10, 'double', 'optional', null],
        ['width', 'width', 11, 'int32', 'optional', null],
        ['height', 'height', 12, 'int32', 'optional', null],
        ['visibility', 'visibility', 13, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['status', 'status', 14, 'enum', 'optional', ['enum', ShortStatus::class]],
        ['comments_enabled', 'commentsEnabled', 15, 'bool', 'optional', null],
        ['allow_remix', 'allowRemix', 16, 'bool', 'optional', null],
        ['allow_duet', 'allowDuet', 17, 'bool', 'optional', null],
        ['sound', 'sound', 18, 'message', 'optional', ['message', Sound::class]],
        ['remix_of', 'remixOf', 19, 'message', 'optional', ['message', RemixSource::class]],
        ['source', 'source', 20, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\SubjectRef::class]],
        ['view_count', 'viewCount', 21, 'int64', 'optional', null],
        ['like_count', 'likeCount', 22, 'int64', 'optional', null],
        ['comment_count', 'commentCount', 23, 'int64', 'optional', null],
        ['share_count', 'shareCount', 24, 'int64', 'optional', null],
        ['save_count', 'saveCount', 25, 'int64', 'optional', null],
        ['pinned', 'pinned', 26, 'bool', 'optional', null],
        ['created_at', 'createdAt', 27, 'message', 'optional', 'timestamp'],
        ['published_at', 'publishedAt', 28, 'message', 'optional', 'timestamp'],
        ['viewer', 'viewer', 29, 'message', 'optional', ['message', ShortViewerState::class]],
        ['studio', 'studio', 30, 'message', 'optional', ['message', ShortStudioInfo::class]],
        ['share_url', 'shareUrl', 31, 'string', 'optional', null],
        ['remix_count', 'remixCount', 32, 'int64', 'optional', null],
        ];
    }
}
