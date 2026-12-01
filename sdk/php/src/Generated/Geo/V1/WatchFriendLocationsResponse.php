<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.WatchFriendLocationsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class WatchFriendLocationsResponse extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.WatchFriendLocationsResponse';

    public ?ListFriendLocationsResponse $snapshot = null;
    public ?FriendLocation $location = null;
    public ?string $removed_user_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['snapshot', 'snapshot', 1, 'message', 'optional', ['message', ListFriendLocationsResponse::class]],
        ['location', 'location', 2, 'message', 'optional', ['message', FriendLocation::class]],
        ['removed_user_id', 'removedUserId', 3, 'string', 'optional', null],
        ];
    }
}
