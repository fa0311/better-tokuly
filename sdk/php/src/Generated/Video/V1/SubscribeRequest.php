<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.SubscribeRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SubscribeRequest extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.SubscribeRequest';

    public ?string $channel_id = null;
    /** @var string|int|null NotificationLevel name */
    public string|int|null $notification_level = null;
    public ?string $source_video_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['channel_id', 'channelId', 1, 'string', 'optional', null],
        ['notification_level', 'notificationLevel', 2, 'enum', 'optional', ['enum', NotificationLevel::class]],
        ['source_video_id', 'sourceVideoId', 3, 'string', 'optional', null],
        ];
    }
}
