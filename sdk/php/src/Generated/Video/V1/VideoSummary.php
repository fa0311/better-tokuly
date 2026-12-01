<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\ChannelSummary;
use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.VideoSummary`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class VideoSummary extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.VideoSummary';

    public ?string $id = null;
    public ?string $short_id = null;
    public ?string $title = null;
    public ?Image $thumbnail = null;
    public ?float $duration_seconds = null;
    public ?ChannelSummary $channel = null;
    public string|int|null $view_count = null;
    public string|int|null $like_count = null;
    public string|int|null $comment_count = null;
    public ?\DateTimeImmutable $published_at = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    /** @var string|int|null VideoStatus name */
    public string|int|null $status = null;
    /** @var string|int|null ProcessingState name */
    public string|int|null $processing = null;
    public ?string $preview_url = null;
    public ?bool $age_restricted = null;
    /** @var string|int|null VideoOrigin name */
    public string|int|null $origin = null;
    /** @var string|int|null VideoCategory name */
    public string|int|null $category = null;
    public ?float $resume_position_seconds = null;
    public ?bool $watched = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $scheduled_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['short_id', 'shortId', 2, 'string', 'optional', null],
        ['title', 'title', 3, 'string', 'optional', null],
        ['thumbnail', 'thumbnail', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['duration_seconds', 'durationSeconds', 5, 'double', 'optional', null],
        ['channel', 'channel', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\ChannelSummary::class]],
        ['view_count', 'viewCount', 7, 'int64', 'optional', null],
        ['like_count', 'likeCount', 8, 'int64', 'optional', null],
        ['comment_count', 'commentCount', 9, 'int64', 'optional', null],
        ['published_at', 'publishedAt', 10, 'message', 'optional', 'timestamp'],
        ['visibility', 'visibility', 11, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['status', 'status', 12, 'enum', 'optional', ['enum', VideoStatus::class]],
        ['processing', 'processing', 13, 'enum', 'optional', ['enum', ProcessingState::class]],
        ['preview_url', 'previewUrl', 14, 'string', 'optional', null],
        ['age_restricted', 'ageRestricted', 15, 'bool', 'optional', null],
        ['origin', 'origin', 16, 'enum', 'optional', ['enum', VideoOrigin::class]],
        ['category', 'category', 17, 'enum', 'optional', ['enum', VideoCategory::class]],
        ['resume_position_seconds', 'resumePositionSeconds', 18, 'double', 'optional', null],
        ['watched', 'watched', 19, 'bool', 'optional', null],
        ['created_at', 'createdAt', 20, 'message', 'optional', 'timestamp'],
        ['scheduled_at', 'scheduledAt', 21, 'message', 'optional', 'timestamp'],
        ];
    }
}
