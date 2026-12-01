<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.TimelineEntry`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class TimelineEntry extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.TimelineEntry';

    public ?Note $note = null;
    public ?RenoteInfo $renote = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['note', 'note', 1, 'message', 'optional', ['message', Note::class]],
        ['renote', 'renote', 2, 'message', 'optional', ['message', RenoteInfo::class]],
        ];
    }
}
