<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\ChannelSummary;
use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;
use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.Playlist`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Playlist extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.Playlist';

    public ?string $id = null;
    public ?string $short_id = null;
    /** @var string|int|null PlaylistKind name */
    public string|int|null $kind = null;
    public ?string $title = null;
    public ?string $description = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    public ?int $item_count = null;
    public ?Image $thumbnail = null;
    public ?UserSummary $owner = null;
    public ?ChannelSummary $channel = null;
    public string|int|null $like_count = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;
    public ?bool $is_owner = null;
    public ?bool $contains_video = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['short_id', 'shortId', 2, 'string', 'optional', null],
        ['kind', 'kind', 3, 'enum', 'optional', ['enum', PlaylistKind::class]],
        ['title', 'title', 4, 'string', 'optional', null],
        ['description', 'description', 5, 'string', 'optional', null],
        ['visibility', 'visibility', 6, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['item_count', 'itemCount', 7, 'int32', 'optional', null],
        ['thumbnail', 'thumbnail', 8, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['owner', 'owner', 9, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['channel', 'channel', 10, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\ChannelSummary::class]],
        ['like_count', 'likeCount', 11, 'int64', 'optional', null],
        ['created_at', 'createdAt', 12, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 13, 'message', 'optional', 'timestamp'],
        ['is_owner', 'isOwner', 14, 'bool', 'optional', null],
        ['contains_video', 'containsVideo', 15, 'bool', 'optional', null],
        ];
    }
}
