<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.VideoStudioInfo`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class VideoStudioInfo extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.VideoStudioInfo';

    public ?string $asset_id = null;
    public ?string $processing_error = null;
    public ?bool $has_custom_thumbnail = null;
    public ?bool $notify_subscribers = null;
    public string|int|null $dislike_count = null;
    public ?string $origin_id = null;
    public ?string $circle_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['asset_id', 'assetId', 1, 'string', 'optional', null],
        ['processing_error', 'processingError', 2, 'string', 'optional', null],
        ['has_custom_thumbnail', 'hasCustomThumbnail', 3, 'bool', 'optional', null],
        ['notify_subscribers', 'notifySubscribers', 4, 'bool', 'optional', null],
        ['dislike_count', 'dislikeCount', 5, 'int64', 'optional', null],
        ['origin_id', 'originId', 6, 'string', 'optional', null],
        ['circle_id', 'circleId', 7, 'string', 'optional', null],
        ];
    }
}
