<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\SubjectRef;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.SubjectPreview`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SubjectPreview extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.SubjectPreview';

    public ?SubjectRef $subject = null;
    public ?string $title = null;
    public ?string $path = null;
    public ?string $image_url = null;
    public ?bool $available = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['subject', 'subject', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\SubjectRef::class]],
        ['title', 'title', 2, 'string', 'optional', null],
        ['path', 'path', 3, 'string', 'optional', null],
        ['image_url', 'imageUrl', 4, 'string', 'optional', null],
        ['available', 'available', 5, 'bool', 'optional', null],
        ];
    }
}
