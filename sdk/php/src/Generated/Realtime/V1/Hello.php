<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Realtime\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Platform;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.realtime.v1.Hello`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Hello extends Message
{
    public const FULL_NAME = 'tokuly.realtime.v1.Hello';

    public ?string $access_token = null;
    /** @var string|int|null Platform name */
    public string|int|null $platform = null;
    public ?string $app_version = null;
    public ?string $device_id = null;
    public ?bool $foreground = null;
    /** @var list<string> */
    public array $topics = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['access_token', 'accessToken', 1, 'string', 'optional', null],
        ['platform', 'platform', 2, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Platform::class]],
        ['app_version', 'appVersion', 3, 'string', 'optional', null],
        ['device_id', 'deviceId', 4, 'string', 'optional', null],
        ['foreground', 'foreground', 5, 'bool', 'optional', null],
        ['topics', 'topics', 6, 'string', 'repeated', null],
        ];
    }
}
