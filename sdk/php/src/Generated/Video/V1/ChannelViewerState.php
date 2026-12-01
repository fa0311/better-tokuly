<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.ChannelViewerState`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ChannelViewerState extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.ChannelViewerState';

    public ?bool $is_owner = null;
    public ?bool $subscribed = null;
    /** @var string|int|null NotificationLevel name */
    public string|int|null $notification_level = null;
    public ?\DateTimeImmutable $subscribed_at = null;
    public ?bool $is_default = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['is_owner', 'isOwner', 1, 'bool', 'optional', null],
        ['subscribed', 'subscribed', 2, 'bool', 'optional', null],
        ['notification_level', 'notificationLevel', 3, 'enum', 'optional', ['enum', NotificationLevel::class]],
        ['subscribed_at', 'subscribedAt', 4, 'message', 'optional', 'timestamp'],
        ['is_default', 'isDefault', 5, 'bool', 'optional', null],
        ];
    }
}
