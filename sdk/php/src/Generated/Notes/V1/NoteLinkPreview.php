<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Media\V1\LinkPreview;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.NoteLinkPreview`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class NoteLinkPreview extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.NoteLinkPreview';

    public ?string $note_id = null;
    public ?LinkPreview $link_preview = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['note_id', 'noteId', 1, 'string', 'optional', null],
        ['link_preview', 'linkPreview', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Media\V1\LinkPreview::class]],
        ];
    }
}
