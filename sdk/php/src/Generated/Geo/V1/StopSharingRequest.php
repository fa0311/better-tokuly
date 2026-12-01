<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.StopSharingRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StopSharingRequest extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.StopSharingRequest';

    public ?\DateTimeImmutable $stopped_at = null;
    public string|int|null $sequence = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['stopped_at', 'stoppedAt', 1, 'message', 'optional', 'timestamp'],
        ['sequence', 'sequence', 2, 'uint64', 'optional', null],
        ];
    }
}
