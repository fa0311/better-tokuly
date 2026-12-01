<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.PublishVideoRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PublishVideoRequest extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.PublishVideoRequest';

    public ?string $video_id = null;
    public ?\DateTimeImmutable $publish_at = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    public ?string $circle_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['video_id', 'videoId', 1, 'string', 'optional', null],
        ['publish_at', 'publishAt', 2, 'message', 'optional', 'timestamp'],
        ['visibility', 'visibility', 3, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['circle_id', 'circleId', 4, 'string', 'optional', null],
        ];
    }
}
