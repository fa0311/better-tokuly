<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.feed.v1.ListNewsRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListNewsRequest extends Message
{
    public const FULL_NAME = 'tokuly.feed.v1.ListNewsRequest';

    public ?PageRequest $page = null;
    /** @var string|int|null NewsOrder name */
    public string|int|null $order = null;
    public ?string $tag = null;
    public ?string $source_id = null;
    public ?string $language = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['page', 'page', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ['order', 'order', 2, 'enum', 'optional', ['enum', NewsOrder::class]],
        ['tag', 'tag', 3, 'string', 'optional', null],
        ['source_id', 'sourceId', 4, 'string', 'optional', null],
        ['language', 'language', 5, 'string', 'optional', null],
        ];
    }
}
