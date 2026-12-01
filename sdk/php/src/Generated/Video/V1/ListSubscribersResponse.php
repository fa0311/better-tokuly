<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageInfo;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.ListSubscribersResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListSubscribersResponse extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.ListSubscribersResponse';

    /** @var list<Subscriber> */
    public array $subscribers = [];
    public ?PageInfo $page = null;
    public string|int|null $subscriber_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['subscribers', 'subscribers', 1, 'message', 'repeated', ['message', Subscriber::class]],
        ['page', 'page', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageInfo::class]],
        ['subscriber_count', 'subscriberCount', 3, 'int64', 'optional', null],
        ];
    }
}
