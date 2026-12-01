<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.SpaceCounts`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SpaceCounts extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.SpaceCounts';

    public ?string $space_id = null;
    public ?int $listener_count = null;
    public ?int $speaker_count = null;
    public ?int $hand_count = null;
    public ?int $peak_listeners = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['space_id', 'spaceId', 1, 'string', 'optional', null],
        ['listener_count', 'listenerCount', 2, 'int32', 'optional', null],
        ['speaker_count', 'speakerCount', 3, 'int32', 'optional', null],
        ['hand_count', 'handCount', 4, 'int32', 'optional', null],
        ['peak_listeners', 'peakListeners', 5, 'int32', 'optional', null],
        ];
    }
}
