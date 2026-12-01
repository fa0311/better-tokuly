<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.FriendInRoom`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class FriendInRoom extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.FriendInRoom';

    public ?UserSummary $user = null;
    public ?string $space_id = null;
    public ?string $hangout_id = null;
    public ?string $title = null;
    public ?string $emoji = null;
    /** @var string|int|null SpaceRole name */
    public string|int|null $role = null;
    public ?\DateTimeImmutable $since = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['space_id', 'spaceId', 2, 'string', 'optional', null],
        ['hangout_id', 'hangoutId', 3, 'string', 'optional', null],
        ['title', 'title', 4, 'string', 'optional', null],
        ['emoji', 'emoji', 5, 'string', 'optional', null],
        ['role', 'role', 6, 'enum', 'optional', ['enum', SpaceRole::class]],
        ['since', 'since', 7, 'message', 'optional', 'timestamp'],
        ];
    }
}
