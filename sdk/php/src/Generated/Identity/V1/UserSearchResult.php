<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.UserSearchResult`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UserSearchResult extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.UserSearchResult';

    public ?UserSummary $user = null;
    /** @var string|int|null Relationship name */
    public string|int|null $relationship = null;
    public ?int $mutual_friend_count = null;
    public ?bool $bot = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['relationship', 'relationship', 2, 'enum', 'optional', ['enum', Relationship::class]],
        ['mutual_friend_count', 'mutualFriendCount', 3, 'int32', 'optional', null],
        ['bot', 'bot', 4, 'bool', 'optional', null],
        ];
    }
}
