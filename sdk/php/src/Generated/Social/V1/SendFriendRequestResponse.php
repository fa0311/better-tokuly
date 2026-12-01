<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Identity\V1\Relationship;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.SendFriendRequestResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SendFriendRequestResponse extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.SendFriendRequestResponse';

    /** @var string|int|null Relationship name */
    public string|int|null $relationship = null;
    public ?FriendRequest $request = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['relationship', 'relationship', 1, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Identity\V1\Relationship::class]],
        ['request', 'request', 2, 'message', 'optional', ['message', FriendRequest::class]],
        ];
    }
}
