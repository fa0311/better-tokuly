<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.GetStoreHomeResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetStoreHomeResponse extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.GetStoreHomeResponse';

    /** @var list<PackSummary> */
    public array $featured = [];
    /** @var list<PackSummary> */
    public array $popular = [];
    /** @var list<PackSummary> */
    public array $newest = [];
    /** @var list<TagCount> */
    public array $tags = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['featured', 'featured', 1, 'message', 'repeated', ['message', PackSummary::class]],
        ['popular', 'popular', 2, 'message', 'repeated', ['message', PackSummary::class]],
        ['newest', 'newest', 3, 'message', 'repeated', ['message', PackSummary::class]],
        ['tags', 'tags', 4, 'message', 'repeated', ['message', TagCount::class]],
        ];
    }
}
