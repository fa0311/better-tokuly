<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.emoji.v1.ListEmojiRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListEmojiRequest extends Message
{
    public const FULL_NAME = 'tokuly.emoji.v1.ListEmojiRequest';

    /** @var string|int|null EmojiState name */
    public string|int|null $state = null;
    public ?string $query = null;
    public ?string $category = null;
    public ?string $author_id = null;
    public ?PageRequest $page = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['state', 'state', 1, 'enum', 'optional', ['enum', EmojiState::class]],
        ['query', 'query', 2, 'string', 'optional', null],
        ['category', 'category', 3, 'string', 'optional', null],
        ['author_id', 'authorId', 4, 'string', 'optional', null],
        ['page', 'page', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ];
    }
}
