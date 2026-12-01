<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.InboxCounts`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class InboxCounts extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.InboxCounts';

    public ?int $unread = null;
    public ?int $inbox = null;
    public ?int $answered = null;
    public ?int $archived = null;
    public ?int $filtered = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['unread', 'unread', 1, 'int32', 'optional', null],
        ['inbox', 'inbox', 2, 'int32', 'optional', null],
        ['answered', 'answered', 3, 'int32', 'optional', null],
        ['archived', 'archived', 4, 'int32', 'optional', null],
        ['filtered', 'filtered', 5, 'int32', 'optional', null],
        ];
    }
}
