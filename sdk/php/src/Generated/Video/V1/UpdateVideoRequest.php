<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.UpdateVideoRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateVideoRequest extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.UpdateVideoRequest';

    public ?string $video_id = null;
    public ?string $title = null;
    public ?string $description = null;
    public ?TagList $tags = null;
    /** @var string|int|null VideoCategory name */
    public string|int|null $category = null;
    public ?string $game = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    public ?bool $age_restricted = null;
    public ?bool $comments_enabled = null;
    public ?bool $notify_subscribers = null;
    public ?string $thumbnail_asset_id = null;
    public ?ChapterList $chapters = null;
    public ?bool $allow_link = null;
    public ?string $circle_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['video_id', 'videoId', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'string', 'optional', null],
        ['description', 'description', 3, 'string', 'optional', null],
        ['tags', 'tags', 4, 'message', 'optional', ['message', TagList::class]],
        ['category', 'category', 5, 'enum', 'optional', ['enum', VideoCategory::class]],
        ['game', 'game', 6, 'string', 'optional', null],
        ['visibility', 'visibility', 7, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['age_restricted', 'ageRestricted', 8, 'bool', 'optional', null],
        ['comments_enabled', 'commentsEnabled', 9, 'bool', 'optional', null],
        ['notify_subscribers', 'notifySubscribers', 10, 'bool', 'optional', null],
        ['thumbnail_asset_id', 'thumbnailAssetId', 11, 'string', 'optional', null],
        ['chapters', 'chapters', 12, 'message', 'optional', ['message', ChapterList::class]],
        ['allow_link', 'allowLink', 13, 'bool', 'optional', null],
        ['circle_id', 'circleId', 14, 'string', 'optional', null],
        ];
    }
}
