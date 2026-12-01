<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.NoteViewerState`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class NoteViewerState extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.NoteViewerState';

    public ?bool $liked = null;
    public ?bool $renoted = null;
    public ?bool $can_renote = null;
    public ?bool $can_quote = null;
    public ?bool $can_edit = null;
    public ?bool $thread_muted = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['liked', 'liked', 1, 'bool', 'optional', null],
        ['renoted', 'renoted', 2, 'bool', 'optional', null],
        ['can_renote', 'canRenote', 3, 'bool', 'optional', null],
        ['can_quote', 'canQuote', 4, 'bool', 'optional', null],
        ['can_edit', 'canEdit', 5, 'bool', 'optional', null],
        ['thread_muted', 'threadMuted', 6, 'bool', 'optional', null],
        ];
    }
}
