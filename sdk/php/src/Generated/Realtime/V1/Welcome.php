<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Realtime\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.realtime.v1.Welcome`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Welcome extends Message
{
    public const FULL_NAME = 'tokuly.realtime.v1.Welcome';

    public ?string $connection_id = null;
    public ?string $user_id = null;
    public ?\DateTimeImmutable $server_time = null;
    public ?int $ping_interval_seconds = null;
    public ?string $transport = null;
    public ?int $moving_interval_seconds = null;
    public ?int $stationary_interval_seconds = null;
    public ?int $protocol_version = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['connection_id', 'connectionId', 1, 'string', 'optional', null],
        ['user_id', 'userId', 2, 'string', 'optional', null],
        ['server_time', 'serverTime', 3, 'message', 'optional', 'timestamp'],
        ['ping_interval_seconds', 'pingIntervalSeconds', 4, 'int32', 'optional', null],
        ['transport', 'transport', 5, 'string', 'optional', null],
        ['moving_interval_seconds', 'movingIntervalSeconds', 6, 'int32', 'optional', null],
        ['stationary_interval_seconds', 'stationaryIntervalSeconds', 7, 'int32', 'optional', null],
        ['protocol_version', 'protocolVersion', 8, 'uint32', 'optional', null],
        ];
    }
}
