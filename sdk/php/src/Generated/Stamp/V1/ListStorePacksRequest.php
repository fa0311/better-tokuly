<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.ListStorePacksRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListStorePacksRequest extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.ListStorePacksRequest';

    /** @var string|int|null StoreSection name */
    public string|int|null $section = null;
    public ?string $tag = null;
    /** @var string|int|null PriceFilter name */
    public string|int|null $price = null;
    public ?PageRequest $page = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['section', 'section', 1, 'enum', 'optional', ['enum', StoreSection::class]],
        ['tag', 'tag', 2, 'string', 'optional', null],
        ['price', 'price', 3, 'enum', 'optional', ['enum', PriceFilter::class]],
        ['page', 'page', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ];
    }
}
