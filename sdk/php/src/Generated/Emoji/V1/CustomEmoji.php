<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.emoji.v1.CustomEmoji`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CustomEmoji extends Message
{
    public const FULL_NAME = 'tokuly.emoji.v1.CustomEmoji';

    public ?string $id = null;
    public ?string $name = null;
    public ?Image $image = null;
    public ?bool $animated = null;
    public ?string $category = null;
    /** @var list<string> */
    public array $aliases = [];
    public ?bool $sensitive = null;
    public ?bool $local_only = null;
    public ?\DateTimeImmutable $added_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['image', 'image', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['animated', 'animated', 4, 'bool', 'optional', null],
        ['category', 'category', 5, 'string', 'optional', null],
        ['aliases', 'aliases', 6, 'string', 'repeated', null],
        ['sensitive', 'sensitive', 7, 'bool', 'optional', null],
        ['local_only', 'localOnly', 8, 'bool', 'optional', null],
        ['added_at', 'addedAt', 9, 'message', 'optional', 'timestamp'],
        ];
    }
}
