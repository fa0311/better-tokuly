<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.ListChannelVideosRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListChannelVideosRequest extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.ListChannelVideosRequest';

    public ?string $channel_id = null;
    /** @var string|int|null ChannelVideoSort name */
    public string|int|null $sort = null;
    /** @var string|int|null VideoOrigin name */
    public string|int|null $origin = null;
    public ?PageRequest $page = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['channel_id', 'channelId', 1, 'string', 'optional', null],
        ['sort', 'sort', 2, 'enum', 'optional', ['enum', ChannelVideoSort::class]],
        ['origin', 'origin', 3, 'enum', 'optional', ['enum', VideoOrigin::class]],
        ['page', 'page', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ];
    }
}
