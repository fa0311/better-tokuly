<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.ListThreadsRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListThreadsRequest extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.ListThreadsRequest';

    public ?string $community_id = null;
    public ?string $channel_id = null;
    /** @var string|int|null ThreadSort name */
    public string|int|null $sort = null;
    /** @var string|int|null TopWindow name */
    public string|int|null $window = null;
    public ?string $tag = null;
    public ?PageRequest $page = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['community_id', 'communityId', 1, 'string', 'optional', null],
        ['channel_id', 'channelId', 2, 'string', 'optional', null],
        ['sort', 'sort', 3, 'enum', 'optional', ['enum', ThreadSort::class]],
        ['window', 'window', 4, 'enum', 'optional', ['enum', TopWindow::class]],
        ['tag', 'tag', 5, 'string', 'optional', null],
        ['page', 'page', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ];
    }
}
