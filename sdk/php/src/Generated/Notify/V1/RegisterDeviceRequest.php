<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notify\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Platform;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notify.v1.RegisterDeviceRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class RegisterDeviceRequest extends Message
{
    public const FULL_NAME = 'tokuly.notify.v1.RegisterDeviceRequest';

    public ?WebPushSubscription $web_push = null;
    public ?string $fcm_token = null;
    public ?ApnsToken $apns = null;
    public ?ApnsToken $apns_voip = null;
    /** @var string|int|null Platform name */
    public string|int|null $platform = null;
    public ?string $locale = null;
    public ?string $device_name = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['web_push', 'webPush', 1, 'message', 'optional', ['message', WebPushSubscription::class]],
        ['fcm_token', 'fcmToken', 2, 'string', 'optional', null],
        ['apns', 'apns', 3, 'message', 'optional', ['message', ApnsToken::class]],
        ['apns_voip', 'apnsVoip', 7, 'message', 'optional', ['message', ApnsToken::class]],
        ['platform', 'platform', 4, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Platform::class]],
        ['locale', 'locale', 5, 'string', 'optional', null],
        ['device_name', 'deviceName', 6, 'string', 'optional', null],
        ];
    }
}
