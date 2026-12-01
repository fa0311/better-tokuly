<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notify\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Platform;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notify.v1.PushDevice`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PushDevice extends Message
{
    public const FULL_NAME = 'tokuly.notify.v1.PushDevice';

    public ?string $id = null;
    /** @var string|int|null PushChannelKind name */
    public string|int|null $channel = null;
    /** @var string|int|null Platform name */
    public string|int|null $platform = null;
    public ?string $locale = null;
    public ?string $device_name = null;
    public ?bool $current = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $last_delivered_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['channel', 'channel', 2, 'enum', 'optional', ['enum', PushChannelKind::class]],
        ['platform', 'platform', 3, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Platform::class]],
        ['locale', 'locale', 4, 'string', 'optional', null],
        ['device_name', 'deviceName', 5, 'string', 'optional', null],
        ['current', 'current', 6, 'bool', 'optional', null],
        ['created_at', 'createdAt', 7, 'message', 'optional', 'timestamp'],
        ['last_delivered_at', 'lastDeliveredAt', 8, 'message', 'optional', 'timestamp'],
        ];
    }
}
