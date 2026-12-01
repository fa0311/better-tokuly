<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.FollowSummary`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class FollowSummary extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.FollowSummary';

    public ?string $user_id = null;
    public ?int $follower_count = null;
    public ?int $following_count = null;
    public ?FollowRelation $relation = null;
    public ?bool $locked = null;
    public ?int $known_follower_count = null;
    /** @var list<UserSummary> */
    public array $known_followers = [];
    public ?FollowPrefs $prefs = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user_id', 'userId', 1, 'string', 'optional', null],
        ['follower_count', 'followerCount', 2, 'int32', 'optional', null],
        ['following_count', 'followingCount', 3, 'int32', 'optional', null],
        ['relation', 'relation', 4, 'message', 'optional', ['message', FollowRelation::class]],
        ['locked', 'locked', 5, 'bool', 'optional', null],
        ['known_follower_count', 'knownFollowerCount', 6, 'int32', 'optional', null],
        ['known_followers', 'knownFollowers', 7, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['prefs', 'prefs', 8, 'message', 'optional', ['message', FollowPrefs::class]],
        ];
    }
}
