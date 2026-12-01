<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.NoteEdit`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class NoteEdit extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.NoteEdit';

    public ?int $version = null;
    public ?string $text = null;
    public ?RichText $body = null;
    public ?bool $content_warning = null;
    public ?string $content_warning_text = null;
    public ?\DateTimeImmutable $replaced_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['version', 'version', 1, 'int32', 'optional', null],
        ['text', 'text', 2, 'string', 'optional', null],
        ['body', 'body', 3, 'message', 'optional', ['message', RichText::class]],
        ['content_warning', 'contentWarning', 4, 'bool', 'optional', null],
        ['content_warning_text', 'contentWarningText', 5, 'string', 'optional', null],
        ['replaced_at', 'replacedAt', 6, 'message', 'optional', 'timestamp'],
        ];
    }
}
