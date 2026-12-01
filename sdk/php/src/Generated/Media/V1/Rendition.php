<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Media\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.media.v1.Rendition`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Rendition extends Message
{
    public const FULL_NAME = 'tokuly.media.v1.Rendition';

    public ?string $name = null;
    public ?int $width = null;
    public ?int $height = null;
    public ?int $bitrate_kbps = null;
    public ?string $codec = null;
    public ?string $url = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['width', 'width', 2, 'int32', 'optional', null],
        ['height', 'height', 3, 'int32', 'optional', null],
        ['bitrate_kbps', 'bitrateKbps', 4, 'int32', 'optional', null],
        ['codec', 'codec', 5, 'string', 'optional', null],
        ['url', 'url', 6, 'string', 'optional', null],
        ];
    }
}
