<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Identity\V1\Status;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.Friend`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Friend extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.Friend';

    public ?UserSummary $user = null;
    public ?\DateTimeImmutable $friends_since = null;
    public ?string $nickname = null;
    public ?bool $favorite = null;
    public ?int $best_friend_rank = null;
    public ?bool $muted = null;
    public ?Status $status = null;
    public ?bool $online = null;
    public ?\DateTimeImmutable $last_seen_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['friends_since', 'friendsSince', 2, 'message', 'optional', 'timestamp'],
        ['nickname', 'nickname', 3, 'string', 'optional', null],
        ['favorite', 'favorite', 4, 'bool', 'optional', null],
        ['best_friend_rank', 'bestFriendRank', 5, 'int32', 'optional', null],
        ['muted', 'muted', 6, 'bool', 'optional', null],
        ['status', 'status', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Identity\V1\Status::class]],
        ['online', 'online', 8, 'bool', 'optional', null],
        ['last_seen_at', 'lastSeenAt', 9, 'message', 'optional', 'timestamp'],
        ];
    }
}
