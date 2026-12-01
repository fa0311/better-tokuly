<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.CreatePlaylistRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreatePlaylistRequest extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.CreatePlaylistRequest';

    public ?string $title = null;
    public ?string $description = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    public ?string $channel_id = null;
    public ?string $video_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['title', 'title', 1, 'string', 'optional', null],
        ['description', 'description', 2, 'string', 'optional', null],
        ['visibility', 'visibility', 3, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['channel_id', 'channelId', 4, 'string', 'optional', null],
        ['video_id', 'videoId', 5, 'string', 'optional', null],
        ];
    }
}
