<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.FriendsCommunity`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class FriendsCommunity extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.FriendsCommunity';

    public ?Community $community = null;
    /** @var list<UserSummary> */
    public array $friends = [];
    public ?int $friend_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['community', 'community', 1, 'message', 'optional', ['message', Community::class]],
        ['friends', 'friends', 2, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['friend_count', 'friendCount', 3, 'int32', 'optional', null],
        ];
    }
}
