<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Video\V1\VideoCategory;
use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.UpdateStreamRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateStreamRequest extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.UpdateStreamRequest';

    public ?string $stream_id = null;
    public ?string $title = null;
    public ?string $description = null;
    public ?TagList $tags = null;
    /** @var string|int|null VideoCategory name */
    public string|int|null $category = null;
    public ?string $game = null;
    public ?string $thumbnail_asset_id = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    public ?\DateTimeImmutable $scheduled_at = null;
    public ?bool $clear_schedule = null;
    public ?bool $low_latency = null;
    public ?bool $dvr_enabled = null;
    public ?bool $auto_archive = null;
    public ?bool $auto_start = null;
    public ?bool $gifts_enabled = null;
    public ?string $circle_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['stream_id', 'streamId', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'string', 'optional', null],
        ['description', 'description', 3, 'string', 'optional', null],
        ['tags', 'tags', 4, 'message', 'optional', ['message', TagList::class]],
        ['category', 'category', 5, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Video\V1\VideoCategory::class]],
        ['game', 'game', 6, 'string', 'optional', null],
        ['thumbnail_asset_id', 'thumbnailAssetId', 7, 'string', 'optional', null],
        ['visibility', 'visibility', 8, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['scheduled_at', 'scheduledAt', 9, 'message', 'optional', 'timestamp'],
        ['clear_schedule', 'clearSchedule', 10, 'bool', 'optional', null],
        ['low_latency', 'lowLatency', 11, 'bool', 'optional', null],
        ['dvr_enabled', 'dvrEnabled', 12, 'bool', 'optional', null],
        ['auto_archive', 'autoArchive', 13, 'bool', 'optional', null],
        ['auto_start', 'autoStart', 14, 'bool', 'optional', null],
        ['gifts_enabled', 'giftsEnabled', 15, 'bool', 'optional', null],
        ['circle_id', 'circleId', 16, 'string', 'optional', null],
        ];
    }
}
