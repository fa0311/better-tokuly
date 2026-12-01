<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.GetStoryCalendarResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetStoryCalendarResponse extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.GetStoryCalendarResponse';

    /** @var list<StoryDay> */
    public array $days = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['days', 'days', 1, 'message', 'repeated', ['message', StoryDay::class]],
        ];
    }
}
