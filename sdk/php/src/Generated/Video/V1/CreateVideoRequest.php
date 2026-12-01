<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.CreateVideoRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateVideoRequest extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.CreateVideoRequest';

    public ?string $channel_id = null;
    public ?string $asset_id = null;
    public ?string $title = null;
    public ?string $description = null;
    /** @var list<string> */
    public array $tags = [];
    /** @var string|int|null VideoCategory name */
    public string|int|null $category = null;
    public ?string $game = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    public ?bool $age_restricted = null;
    public ?bool $comments_enabled = null;
    public ?bool $notify_subscribers = null;
    public ?string $thumbnail_asset_id = null;
    /** @var list<Chapter> */
    public array $chapters = [];
    public ?bool $allow_link = null;
    public ?string $circle_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['channel_id', 'channelId', 1, 'string', 'optional', null],
        ['asset_id', 'assetId', 2, 'string', 'optional', null],
        ['title', 'title', 3, 'string', 'optional', null],
        ['description', 'description', 4, 'string', 'optional', null],
        ['tags', 'tags', 5, 'string', 'repeated', null],
        ['category', 'category', 6, 'enum', 'optional', ['enum', VideoCategory::class]],
        ['game', 'game', 7, 'string', 'optional', null],
        ['visibility', 'visibility', 8, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['age_restricted', 'ageRestricted', 9, 'bool', 'optional', null],
        ['comments_enabled', 'commentsEnabled', 10, 'bool', 'optional', null],
        ['notify_subscribers', 'notifySubscribers', 11, 'bool', 'optional', null],
        ['thumbnail_asset_id', 'thumbnailAssetId', 12, 'string', 'optional', null],
        ['chapters', 'chapters', 13, 'message', 'repeated', ['message', Chapter::class]],
        ['allow_link', 'allowLink', 14, 'bool', 'optional', null],
        ['circle_id', 'circleId', 15, 'string', 'optional', null],
        ];
    }
}
