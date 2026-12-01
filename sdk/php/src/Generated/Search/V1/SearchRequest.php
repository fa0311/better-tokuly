<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Search\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.search.v1.SearchRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SearchRequest extends Message
{
    public const FULL_NAME = 'tokuly.search.v1.SearchRequest';

    public ?string $query = null;
    /** @var string|int|null SearchKind name */
    public string|int|null $kind = null;
    /** @var string|int|null SearchSort name */
    public string|int|null $sort = null;
    public ?PageRequest $page = null;
    public ?string $owner_id = null;
    public ?bool $skip_history = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['query', 'query', 1, 'string', 'optional', null],
        ['kind', 'kind', 2, 'enum', 'optional', ['enum', SearchKind::class]],
        ['sort', 'sort', 3, 'enum', 'optional', ['enum', SearchSort::class]],
        ['page', 'page', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ['owner_id', 'ownerId', 5, 'string', 'optional', null],
        ['skip_history', 'skipHistory', 6, 'bool', 'optional', null],
        ];
    }
}
