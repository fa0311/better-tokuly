<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.GetBadgeResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetBadgeResponse extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.GetBadgeResponse';

    public ?Badge $badge = null;
    /** @var list<UserSummary> */
    public array $friend_owners = [];
    public ?int $friend_owner_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['badge', 'badge', 1, 'message', 'optional', ['message', Badge::class]],
        ['friend_owners', 'friendOwners', 2, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['friend_owner_count', 'friendOwnerCount', 3, 'int32', 'optional', null],
        ];
    }
}
