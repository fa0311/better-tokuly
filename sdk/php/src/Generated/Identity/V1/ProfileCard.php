<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\LocalizedText;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.ProfileCard`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ProfileCard extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.ProfileCard';

    public ?string $kind = null;
    public ?LocalizedText $title = null;
    public ?LocalizedText $text = null;
    public ?string $emoji = null;
    public ?Image $image = null;
    public ?string $path = null;
    /** @var array<string,string> */
    public array $data = [];
    public ?int $order = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['kind', 'kind', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['text', 'text', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['emoji', 'emoji', 4, 'string', 'optional', null],
        ['image', 'image', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['path', 'path', 6, 'string', 'optional', null],
        ['data', 'data', 7, 'message', 'repeated', ['map', 'string', 'string', null]],
        ['order', 'order', 8, 'int32', 'optional', null],
        ];
    }
}
