<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.GetCurrentStudySessionResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetCurrentStudySessionResponse extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.GetCurrentStudySessionResponse';

    public ?StudySession $session = null;
    public ?int $heartbeat_interval_seconds = null;
    public ?int $idle_timeout_seconds = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['session', 'session', 1, 'message', 'optional', ['message', StudySession::class]],
        ['heartbeat_interval_seconds', 'heartbeatIntervalSeconds', 2, 'int32', 'optional', null],
        ['idle_timeout_seconds', 'idleTimeoutSeconds', 3, 'int32', 'optional', null],
        ];
    }
}
