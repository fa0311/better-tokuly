<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.ReactionEmoji`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ReactionEmoji extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.ReactionEmoji';

    public ?string $name = null;
    public ?Image $image = null;
    public ?string $static_url = null;
    public ?bool $animated = null;
    public ?bool $sensitive = null;
    public ?bool $available = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['image', 'image', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['static_url', 'staticUrl', 3, 'string', 'optional', null],
        ['animated', 'animated', 4, 'bool', 'optional', null],
        ['sensitive', 'sensitive', 5, 'bool', 'optional', null],
        ['available', 'available', 6, 'bool', 'optional', null],
        ];
    }
}
