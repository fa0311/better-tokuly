<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.ListDirectoryRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListDirectoryRequest extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.ListDirectoryRequest';

    /** @var string|int|null CommunityCategory name */
    public string|int|null $category = null;
    public ?string $tag = null;
    public ?string $language = null;
    public ?string $query = null;
    /** @var string|int|null DirectorySort name */
    public string|int|null $sort = null;
    public ?PageRequest $page = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['category', 'category', 1, 'enum', 'optional', ['enum', CommunityCategory::class]],
        ['tag', 'tag', 2, 'string', 'optional', null],
        ['language', 'language', 3, 'string', 'optional', null],
        ['query', 'query', 4, 'string', 'optional', null],
        ['sort', 'sort', 5, 'enum', 'optional', ['enum', DirectorySort::class]],
        ['page', 'page', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ];
    }
}
