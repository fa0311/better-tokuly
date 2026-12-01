<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.EditNoteRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class EditNoteRequest extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.EditNoteRequest';

    public ?string $note_id = null;
    public ?string $text = null;
    public ?bool $content_warning = null;
    public ?string $content_warning_text = null;
    /** @var list<AttachmentDetailsInput> */
    public array $attachment_details = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['note_id', 'noteId', 1, 'string', 'optional', null],
        ['text', 'text', 2, 'string', 'optional', null],
        ['content_warning', 'contentWarning', 3, 'bool', 'optional', null],
        ['content_warning_text', 'contentWarningText', 4, 'string', 'optional', null],
        ['attachment_details', 'attachmentDetails', 5, 'message', 'repeated', ['message', AttachmentDetailsInput::class]],
        ];
    }
}
