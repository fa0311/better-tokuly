<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.SetNoteVisibilityRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SetNoteVisibilityRequest extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.SetNoteVisibilityRequest';

    public ?string $note_id = null;
    /** @var string|int|null Visibility name */
    public string|int|null $visibility = null;
    public ?string $circle_id = null;
    /** @var list<string> */
    public array $direct_user_ids = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['note_id', 'noteId', 1, 'string', 'optional', null],
        ['visibility', 'visibility', 2, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['circle_id', 'circleId', 3, 'string', 'optional', null],
        ['direct_user_ids', 'directUserIds', 4, 'string', 'repeated', null],
        ];
    }
}
