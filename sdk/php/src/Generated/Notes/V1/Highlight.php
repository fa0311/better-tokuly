<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.Highlight`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Highlight extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.Highlight';

    public ?string $id = null;
    public ?string $owner_id = null;
    public ?string $title = null;
    public ?Image $cover = null;
    public ?int $story_count = null;
    public ?\DateTimeImmutable $updated_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['owner_id', 'ownerId', 2, 'string', 'optional', null],
        ['title', 'title', 3, 'string', 'optional', null],
        ['cover', 'cover', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['story_count', 'storyCount', 5, 'int32', 'optional', null],
        ['updated_at', 'updatedAt', 6, 'message', 'optional', 'timestamp'],
        ];
    }
}
