<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.Profile`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Profile extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.Profile';

    public ?UserSummary $user = null;
    public ?string $bio = null;
    public ?Image $banner = null;
    public ?\DateTimeImmutable $joined_at = null;
    public ?Status $status = null;
    /** @var string|int|null Relationship name */
    public string|int|null $relationship = null;
    public ?ProfileStats $stats = null;
    public ?NowPlaying $now_playing = null;
    public ?float $distance_meters = null;
    /** @var list<UserSummary> */
    public array $mutual_friends = [];
    public ?int $mutual_friend_count = null;
    public ?\DateTimeImmutable $friends_since = null;
    public ?bool $best_friend = null;
    public ?string $school_name = null;
    /** @var list<ProfileCard> */
    public array $cards = [];
    public ?ProfileExtras $extras = null;
    public ?bool $bot = null;
    public ?UserSummary $bot_owner = null;
    public ?BirthdayView $birthday = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['bio', 'bio', 2, 'string', 'optional', null],
        ['banner', 'banner', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['joined_at', 'joinedAt', 4, 'message', 'optional', 'timestamp'],
        ['status', 'status', 5, 'message', 'optional', ['message', Status::class]],
        ['relationship', 'relationship', 6, 'enum', 'optional', ['enum', Relationship::class]],
        ['stats', 'stats', 7, 'message', 'optional', ['message', ProfileStats::class]],
        ['now_playing', 'nowPlaying', 8, 'message', 'optional', ['message', NowPlaying::class]],
        ['distance_meters', 'distanceMeters', 9, 'double', 'optional', null],
        ['mutual_friends', 'mutualFriends', 10, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['mutual_friend_count', 'mutualFriendCount', 11, 'int32', 'optional', null],
        ['friends_since', 'friendsSince', 12, 'message', 'optional', 'timestamp'],
        ['best_friend', 'bestFriend', 13, 'bool', 'optional', null],
        ['school_name', 'schoolName', 14, 'string', 'optional', null],
        ['cards', 'cards', 15, 'message', 'repeated', ['message', ProfileCard::class]],
        ['extras', 'extras', 16, 'message', 'optional', ['message', ProfileExtras::class]],
        ['bot', 'bot', 17, 'bool', 'optional', null],
        ['bot_owner', 'botOwner', 18, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['birthday', 'birthday', 19, 'message', 'optional', ['message', BirthdayView::class]],
        ];
    }
}
