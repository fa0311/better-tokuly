<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Search\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageInfo;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.search.v1.SearchResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SearchResponse extends Message
{
    public const FULL_NAME = 'tokuly.search.v1.SearchResponse';

    /** @var list<SearchHit> */
    public array $hits = [];
    public ?PageInfo $page = null;
    /** @var list<KindCount> */
    public array $counts = [];
    public string|int|null $total = null;
    public ?string $query = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['hits', 'hits', 1, 'message', 'repeated', ['message', SearchHit::class]],
        ['page', 'page', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageInfo::class]],
        ['counts', 'counts', 3, 'message', 'repeated', ['message', KindCount::class]],
        ['total', 'total', 4, 'int64', 'optional', null],
        ['query', 'query', 5, 'string', 'optional', null],
        ];
    }
}
