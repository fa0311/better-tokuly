<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.FollowRelation`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class FollowRelation extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.FollowRelation';

    /** @var string|int|null FollowState name */
    public string|int|null $following = null;
    public ?bool $follows_you = null;
    public ?bool $friends = null;
    public ?bool $self = null;
    public ?bool $blocked = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['following', 'following', 1, 'enum', 'optional', ['enum', FollowState::class]],
        ['follows_you', 'followsYou', 2, 'bool', 'optional', null],
        ['friends', 'friends', 3, 'bool', 'optional', null],
        ['self', 'self', 4, 'bool', 'optional', null],
        ['blocked', 'blocked', 5, 'bool', 'optional', null],
        ];
    }
}
