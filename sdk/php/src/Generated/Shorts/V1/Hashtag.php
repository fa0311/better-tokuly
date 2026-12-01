<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.shorts.v1.Hashtag`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Hashtag extends Message
{
    public const FULL_NAME = 'tokuly.shorts.v1.Hashtag';

    public ?string $tag = null;
    public string|int|null $short_count = null;
    public string|int|null $view_count = null;
    public ?int $trending_rank = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['tag', 'tag', 1, 'string', 'optional', null],
        ['short_count', 'shortCount', 2, 'int64', 'optional', null],
        ['view_count', 'viewCount', 3, 'int64', 'optional', null],
        ['trending_rank', 'trendingRank', 4, 'int32', 'optional', null],
        ];
    }
}
