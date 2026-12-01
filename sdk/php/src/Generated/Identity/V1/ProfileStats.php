<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.ProfileStats`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ProfileStats extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.ProfileStats';

    public ?int $friend_count = null;
    public ?int $intro_count = null;
    public string|int|null $profile_view_count = null;
    public ?int $note_count = null;
    public ?int $bump_count = null;
    public ?float $explored_percent = null;
    public ?int $visited_country_count = null;
    public ?int $stamp_pack_count = null;
    public ?int $days_since_joined = null;
    public ?int $follower_count = null;
    public ?int $following_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['friend_count', 'friendCount', 1, 'int32', 'optional', null],
        ['intro_count', 'introCount', 2, 'int32', 'optional', null],
        ['profile_view_count', 'profileViewCount', 3, 'int64', 'optional', null],
        ['note_count', 'noteCount', 4, 'int32', 'optional', null],
        ['bump_count', 'bumpCount', 5, 'int32', 'optional', null],
        ['explored_percent', 'exploredPercent', 6, 'double', 'optional', null],
        ['visited_country_count', 'visitedCountryCount', 7, 'int32', 'optional', null],
        ['stamp_pack_count', 'stampPackCount', 8, 'int32', 'optional', null],
        ['days_since_joined', 'daysSinceJoined', 9, 'int32', 'optional', null],
        ['follower_count', 'followerCount', 10, 'int32', 'optional', null],
        ['following_count', 'followingCount', 11, 'int32', 'optional', null],
        ];
    }
}
