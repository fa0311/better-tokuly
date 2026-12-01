<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.SendFriendRequestRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SendFriendRequestRequest extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.SendFriendRequestRequest';

    public ?string $user_id = null;
    public ?string $handle = null;
    /** @var string|int|null FriendSource name */
    public string|int|null $source = null;
    public ?string $message = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user_id', 'userId', 1, 'string', 'optional', null],
        ['handle', 'handle', 2, 'string', 'optional', null],
        ['source', 'source', 3, 'enum', 'optional', ['enum', FriendSource::class]],
        ['message', 'message', 4, 'string', 'optional', null],
        ];
    }
}
