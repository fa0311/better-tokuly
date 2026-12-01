<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.SocialEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SocialEvent extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.SocialEvent';

    public ?FriendRequest $friend_request_received = null;
    public ?Friend $friend_request_accepted = null;
    public ?string $friend_removed_user_id = null;
    public ?Bump $bump = null;
    public ?Bump $friends_bumped = null;
    public ?BuzzEvent $buzz = null;
    public ?KnockEvent $knock = null;
    public ?MapReaction $map_reaction = null;
    public ?MapViewEvent $map_view = null;
    public ?string $friend_request_cancelled_id = null;
    public ?FollowRequestEntry $follow_request_received = null;
    public ?string $follow_request_cancelled_id = null;
    public ?FollowEntry $follow_request_approved = null;
    public ?FollowEntry $new_follower = null;
    public ?string $blocked_user_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['friend_request_received', 'friendRequestReceived', 1, 'message', 'optional', ['message', FriendRequest::class]],
        ['friend_request_accepted', 'friendRequestAccepted', 2, 'message', 'optional', ['message', Friend::class]],
        ['friend_removed_user_id', 'friendRemovedUserId', 3, 'string', 'optional', null],
        ['bump', 'bump', 4, 'message', 'optional', ['message', Bump::class]],
        ['friends_bumped', 'friendsBumped', 5, 'message', 'optional', ['message', Bump::class]],
        ['buzz', 'buzz', 6, 'message', 'optional', ['message', BuzzEvent::class]],
        ['knock', 'knock', 7, 'message', 'optional', ['message', KnockEvent::class]],
        ['map_reaction', 'mapReaction', 8, 'message', 'optional', ['message', MapReaction::class]],
        ['map_view', 'mapView', 9, 'message', 'optional', ['message', MapViewEvent::class]],
        ['friend_request_cancelled_id', 'friendRequestCancelledId', 10, 'string', 'optional', null],
        ['follow_request_received', 'followRequestReceived', 11, 'message', 'optional', ['message', FollowRequestEntry::class]],
        ['follow_request_cancelled_id', 'followRequestCancelledId', 12, 'string', 'optional', null],
        ['follow_request_approved', 'followRequestApproved', 13, 'message', 'optional', ['message', FollowEntry::class]],
        ['new_follower', 'newFollower', 14, 'message', 'optional', ['message', FollowEntry::class]],
        ['blocked_user_id', 'blockedUserId', 15, 'string', 'optional', null],
        ];
    }
}
