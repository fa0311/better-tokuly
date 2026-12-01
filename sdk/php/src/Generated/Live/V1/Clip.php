<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\ChannelSummary;
use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;
use Tokuly\Sdk\Generated\Media\V1\VideoInfo;
use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.Clip`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Clip extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.Clip';

    public ?string $id = null;
    public ?string $short_id = null;
    public ?string $title = null;
    public ?UserSummary $creator = null;
    public ?ChannelSummary $channel = null;
    public ?string $stream_id = null;
    public ?string $video_id = null;
    public ?string $source_title = null;
    public ?float $start_seconds = null;
    public ?float $duration_seconds = null;
    /** @var string|int|null ClipStatus name */
    public string|int|null $status = null;
    public ?VideoInfo $playback = null;
    public ?Image $thumbnail = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    public string|int|null $like_count = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?bool $can_delete = null;
    public ?string $asset_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['short_id', 'shortId', 2, 'string', 'optional', null],
        ['title', 'title', 3, 'string', 'optional', null],
        ['creator', 'creator', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['channel', 'channel', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\ChannelSummary::class]],
        ['stream_id', 'streamId', 6, 'string', 'optional', null],
        ['video_id', 'videoId', 7, 'string', 'optional', null],
        ['source_title', 'sourceTitle', 8, 'string', 'optional', null],
        ['start_seconds', 'startSeconds', 9, 'double', 'optional', null],
        ['duration_seconds', 'durationSeconds', 10, 'double', 'optional', null],
        ['status', 'status', 11, 'enum', 'optional', ['enum', ClipStatus::class]],
        ['playback', 'playback', 12, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Media\V1\VideoInfo::class]],
        ['thumbnail', 'thumbnail', 13, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['visibility', 'visibility', 14, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['like_count', 'likeCount', 15, 'int64', 'optional', null],
        ['created_at', 'createdAt', 16, 'message', 'optional', 'timestamp'],
        ['can_delete', 'canDelete', 17, 'bool', 'optional', null],
        ['asset_id', 'assetId', 18, 'string', 'optional', null],
        ];
    }
}
