<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notify\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notify.v1.NotifyEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class NotifyEvent extends Message
{
    public const FULL_NAME = 'tokuly.notify.v1.NotifyEvent';

    public ?NotificationReceived $received = null;
    public ?NotificationsRead $read = null;
    public ?NotificationsRemoved $removed = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['received', 'received', 1, 'message', 'optional', ['message', NotificationReceived::class]],
        ['read', 'read', 2, 'message', 'optional', ['message', NotificationsRead::class]],
        ['removed', 'removed', 3, 'message', 'optional', ['message', NotificationsRemoved::class]],
        ];
    }
}
