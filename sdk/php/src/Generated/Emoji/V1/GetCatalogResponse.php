<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.emoji.v1.GetCatalogResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetCatalogResponse extends Message
{
    public const FULL_NAME = 'tokuly.emoji.v1.GetCatalogResponse';

    public string|int|null $version = null;
    /** @var list<CustomEmoji> */
    public array $emojis = [];
    /** @var list<Category> */
    public array $categories = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['version', 'version', 1, 'int64', 'optional', null],
        ['emojis', 'emojis', 2, 'message', 'repeated', ['message', CustomEmoji::class]],
        ['categories', 'categories', 3, 'message', 'repeated', ['message', Category::class]],
        ];
    }
}
