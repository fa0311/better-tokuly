<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageInfo;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.ListMyCommunitiesResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListMyCommunitiesResponse extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.ListMyCommunitiesResponse';

    /** @var list<Community> */
    public array $communities = [];
    /** @var list<Community> */
    public array $requested = [];
    public ?PageInfo $page = null;
    public ?int $max_owned = null;
    public ?int $owned_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['communities', 'communities', 1, 'message', 'repeated', ['message', Community::class]],
        ['requested', 'requested', 2, 'message', 'repeated', ['message', Community::class]],
        ['page', 'page', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageInfo::class]],
        ['max_owned', 'maxOwned', 4, 'int32', 'optional', null],
        ['owned_count', 'ownedCount', 5, 'int32', 'optional', null],
        ];
    }
}
