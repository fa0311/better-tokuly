<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\ChannelSummary;
use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.Channel`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Channel extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.Channel';

    public ?ChannelSummary $summary = null;
    public ?string $description = null;
    public ?Image $banner = null;
    /** @var list<ChannelLink> */
    public array $links = [];
    public string|int|null $video_count = null;
    public string|int|null $view_count = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?string $trailer_video_id = null;
    public ?ChannelViewerState $viewer = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['summary', 'summary', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\ChannelSummary::class]],
        ['description', 'description', 2, 'string', 'optional', null],
        ['banner', 'banner', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['links', 'links', 4, 'message', 'repeated', ['message', ChannelLink::class]],
        ['video_count', 'videoCount', 5, 'int64', 'optional', null],
        ['view_count', 'viewCount', 6, 'int64', 'optional', null],
        ['created_at', 'createdAt', 7, 'message', 'optional', 'timestamp'],
        ['trailer_video_id', 'trailerVideoId', 8, 'string', 'optional', null],
        ['viewer', 'viewer', 9, 'message', 'optional', ['message', ChannelViewerState::class]],
        ];
    }
}
