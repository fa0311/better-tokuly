<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Media\V1\Attachment;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.StoryItem`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StoryItem extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.StoryItem';

    public ?Attachment $media = null;
    public ?string $caption = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['media', 'media', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Media\V1\Attachment::class]],
        ['caption', 'caption', 2, 'string', 'optional', null],
        ];
    }
}
