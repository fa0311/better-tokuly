<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.VideoViewerState`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class VideoViewerState extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.VideoViewerState';

    public ?bool $is_owner = null;
    /** @var string|int|null Rating name */
    public string|int|null $rating = null;
    public ?bool $in_watch_later = null;
    public ?bool $subscribed = null;
    /** @var string|int|null NotificationLevel name */
    public string|int|null $notification_level = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['is_owner', 'isOwner', 1, 'bool', 'optional', null],
        ['rating', 'rating', 2, 'enum', 'optional', ['enum', Rating::class]],
        ['in_watch_later', 'inWatchLater', 3, 'bool', 'optional', null],
        ['subscribed', 'subscribed', 4, 'bool', 'optional', null],
        ['notification_level', 'notificationLevel', 5, 'enum', 'optional', ['enum', NotificationLevel::class]],
        ];
    }
}
