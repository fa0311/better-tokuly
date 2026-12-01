<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.Oshi`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Oshi extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.Oshi';

    public ?string $id = null;
    public ?string $name = null;
    public ?Image $image = null;
    public ?string $url = null;
    public ?string $emoji = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['image', 'image', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['url', 'url', 4, 'string', 'optional', null],
        ['emoji', 'emoji', 5, 'string', 'optional', null],
        ];
    }
}
