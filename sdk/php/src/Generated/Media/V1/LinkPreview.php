<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Media\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.media.v1.LinkPreview`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class LinkPreview extends Message
{
    public const FULL_NAME = 'tokuly.media.v1.LinkPreview';

    public ?string $url = null;
    public ?string $title = null;
    public ?string $description = null;
    public ?string $site_name = null;
    public ?string $image_url = null;
    public ?string $favicon_url = null;
    public ?string $embed_provider = null;
    public ?string $embed_id = null;
    public ?int $image_width = null;
    public ?int $image_height = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['url', 'url', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'string', 'optional', null],
        ['description', 'description', 3, 'string', 'optional', null],
        ['site_name', 'siteName', 4, 'string', 'optional', null],
        ['image_url', 'imageUrl', 5, 'string', 'optional', null],
        ['favicon_url', 'faviconUrl', 6, 'string', 'optional', null],
        ['embed_provider', 'embedProvider', 7, 'string', 'optional', null],
        ['embed_id', 'embedId', 8, 'string', 'optional', null],
        ['image_width', 'imageWidth', 9, 'int32', 'optional', null],
        ['image_height', 'imageHeight', 10, 'int32', 'optional', null],
        ];
    }
}
