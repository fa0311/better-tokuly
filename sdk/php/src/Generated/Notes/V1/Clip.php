<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.Clip`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Clip extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.Clip';

    public ?string $id = null;
    public ?UserSummary $owner = null;
    public ?string $name = null;
    public ?string $description = null;
    public ?bool $public = null;
    public ?int $note_count = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;
    public ?bool $contains_note = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['owner', 'owner', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['name', 'name', 3, 'string', 'optional', null],
        ['description', 'description', 4, 'string', 'optional', null],
        ['public', 'public', 5, 'bool', 'optional', null],
        ['note_count', 'noteCount', 6, 'int32', 'optional', null],
        ['created_at', 'createdAt', 7, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 8, 'message', 'optional', 'timestamp'],
        ['contains_note', 'containsNote', 9, 'bool', 'optional', null],
        ];
    }
}
