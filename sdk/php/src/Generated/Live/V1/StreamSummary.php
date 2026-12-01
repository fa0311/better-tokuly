<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\ChannelSummary;
use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Video\V1\VideoCategory;
use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.StreamSummary`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StreamSummary extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.StreamSummary';

    public ?string $id = null;
    public ?string $short_id = null;
    public ?string $title = null;
    public ?Image $thumbnail = null;
    public ?ChannelSummary $channel = null;
    /** @var string|int|null StreamStatus name */
    public string|int|null $status = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    /** @var string|int|null VideoCategory name */
    public string|int|null $category = null;
    public ?string $game = null;
    public string|int|null $viewer_count = null;
    public string|int|null $peak_viewer_count = null;
    public string|int|null $like_count = null;
    public ?\DateTimeImmutable $scheduled_at = null;
    public ?\DateTimeImmutable $started_at = null;
    public ?\DateTimeImmutable $ended_at = null;
    public ?bool $low_latency = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['short_id', 'shortId', 2, 'string', 'optional', null],
        ['title', 'title', 3, 'string', 'optional', null],
        ['thumbnail', 'thumbnail', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['channel', 'channel', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\ChannelSummary::class]],
        ['status', 'status', 6, 'enum', 'optional', ['enum', StreamStatus::class]],
        ['visibility', 'visibility', 7, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['category', 'category', 8, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Video\V1\VideoCategory::class]],
        ['game', 'game', 9, 'string', 'optional', null],
        ['viewer_count', 'viewerCount', 10, 'int64', 'optional', null],
        ['peak_viewer_count', 'peakViewerCount', 11, 'int64', 'optional', null],
        ['like_count', 'likeCount', 12, 'int64', 'optional', null],
        ['scheduled_at', 'scheduledAt', 13, 'message', 'optional', 'timestamp'],
        ['started_at', 'startedAt', 14, 'message', 'optional', 'timestamp'],
        ['ended_at', 'endedAt', 15, 'message', 'optional', 'timestamp'],
        ['low_latency', 'lowLatency', 16, 'bool', 'optional', null],
        ['created_at', 'createdAt', 17, 'message', 'optional', 'timestamp'],
        ];
    }
}
