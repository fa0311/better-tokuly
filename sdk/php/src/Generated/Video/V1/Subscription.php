<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\ChannelSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.Subscription`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Subscription extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.Subscription';

    public ?ChannelSummary $channel = null;
    /** @var string|int|null NotificationLevel name */
    public string|int|null $notification_level = null;
    public ?\DateTimeImmutable $subscribed_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['channel', 'channel', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\ChannelSummary::class]],
        ['notification_level', 'notificationLevel', 2, 'enum', 'optional', ['enum', NotificationLevel::class]],
        ['subscribed_at', 'subscribedAt', 3, 'message', 'optional', 'timestamp'],
        ];
    }
}
