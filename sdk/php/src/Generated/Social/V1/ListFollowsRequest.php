<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.ListFollowsRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListFollowsRequest extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.ListFollowsRequest';

    public ?string $user_id = null;
    /** @var string|int|null FollowList name */
    public string|int|null $list = null;
    public ?string $query = null;
    public ?PageRequest $page = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user_id', 'userId', 1, 'string', 'optional', null],
        ['list', 'list', 2, 'enum', 'optional', ['enum', FollowList::class]],
        ['query', 'query', 3, 'string', 'optional', null],
        ['page', 'page', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ];
    }
}
