<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.MiniAppManifest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class MiniAppManifest extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.MiniAppManifest';

    public ?string $name = null;
    public ?Image $icon = null;
    public ?string $launch_url = null;
    /** @var list<string> */
    public array $scopes = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['icon', 'icon', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['launch_url', 'launchUrl', 3, 'string', 'optional', null],
        ['scopes', 'scopes', 4, 'string', 'repeated', null],
        ];
    }
}
